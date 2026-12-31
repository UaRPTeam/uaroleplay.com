import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { verifyAdminPassword } from "./admin-password.mjs";
import { hasAdminPermission, type AdminPermission, type AdminRole } from "./admin-permissions";
import { getPool } from "./db";

const cookieName = "uarp_admin";
const maxAge = 24 * 60 * 60;
const tokenPattern = /^[\w-]{43}$/;

type Admin = { id: string; email: string; role: AdminRole; display_name: string | null };
type LoginAccount = { id: string; password_hash: string; active: boolean };

export function adminConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

async function reserveAttempt(key: string, limit: number) {
  const { rows } = await getPool().query<{ allowed: boolean }>(
    `INSERT INTO admin_login_attempts (key, attempts, expires_at)
     VALUES ($1, 1, now() + interval '15 minutes')
     ON CONFLICT (key) DO UPDATE SET
       attempts = CASE WHEN admin_login_attempts.expires_at <= now() THEN 1
                       ELSE least(admin_login_attempts.attempts + 1, $2::integer + 1) END,
       expires_at = CASE WHEN admin_login_attempts.expires_at <= now() THEN excluded.expires_at
                         ELSE admin_login_attempts.expires_at END
     RETURNING attempts <= $2::integer AS allowed`,
    [key, limit],
  );
  return rows[0].allowed;
}

export async function startAdminSession(email: string, password: string) {
  if (!adminConfigured()) return false;

  const requestHeaders = await headers();
  const address = process.env.VERCEL ? requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() : null;
  const accountKey = digest(`account:${email}`);
  const addressKey = digest(`address:${address || "local"}`);
  if (!await reserveAttempt(addressKey, 60) ||
      !await reserveAttempt(accountKey, 10)) return false;

  const pool = getPool();
  const { rows: [account] } = await pool.query<LoginAccount>(
    "SELECT id, password_hash, active FROM admin_accounts WHERE email = $1",
    [email],
  );
  const verified = await verifyAdminPassword(password, account?.password_hash);
  if (!verified || !account?.active) return false;

  const token = randomBytes(32).toString("base64url");
  const result = await pool.query(
    `WITH signed_in AS (
       UPDATE admin_accounts SET last_login_at = now()
       WHERE id = $1 AND password_hash = $2 AND email = $3 AND active RETURNING id
     )
     INSERT INTO admin_sessions (token_hash, account_id, expires_at)
     SELECT $4, id, now() + ($5::integer * interval '1 second') FROM signed_in`,
    [account.id, account.password_hash, email, digest(token), maxAge],
  );
  if (!result.rowCount) return false;

  await Promise.all([
    pool.query("DELETE FROM admin_sessions WHERE expires_at <= now()"),
    pool.query("DELETE FROM admin_login_attempts WHERE key = $1 OR expires_at <= now()", [accountKey]),
    pool.query("UPDATE admin_login_attempts SET attempts = greatest(attempts - 1, 0) WHERE key = $1 AND expires_at > now()", [addressKey]),
  ]);

  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge,
  });
  return true;
}

export const getAdminSession = cache(async () => {
  if (!adminConfigured()) return null;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !tokenPattern.test(token)) return null;
  const { rows } = await getPool().query<Admin>(
    `SELECT a.id, a.email, a.role, a.display_name FROM admin_sessions s JOIN admin_accounts a ON a.id = s.account_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND a.active`,
    [digest(token)],
  );
  return rows[0] ?? null;
});

export async function requireAdmin(permission: AdminPermission) {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  if (!hasAdminPermission(admin.role, permission)) redirect("/admin/forbidden");
  return admin;
}

export async function endAdminSession() {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (adminConfigured() && token && tokenPattern.test(token)) {
    await getPool().query("DELETE FROM admin_sessions WHERE token_hash = $1", [digest(token)]);
  }
  store.set(cookieName, "", { path: "/admin", maxAge: 0 });
}
