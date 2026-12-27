import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const cookieName = "uarp_editor";
const maxAge = 8 * 60 * 60;

export function adminConfigured() {
  return Boolean(process.env.DATABASE_URL) &&
    (process.env.BLOG_ADMIN_PASSWORD?.length ?? 0) >= 32 &&
    (process.env.BLOG_SESSION_SECRET?.length ?? 0) >= 32;
}

function matches(left: string, right: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

function sign(message: string) {
  return createHmac("sha256", process.env.BLOG_SESSION_SECRET!).update(message).digest("base64url");
}

export async function startAdminSession(password: string) {
  if (!adminConfigured() || !matches(password, process.env.BLOG_ADMIN_PASSWORD!)) {
    return false;
  }

  const payload = `${Math.floor(Date.now() / 1000) + maxAge}.${randomBytes(24).toString("base64url")}`;
  (await cookies()).set(cookieName, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge,
  });
  return true;
}

export async function hasAdminSession() {
  if (!adminConfigured()) return false;
  const cookie = (await cookies()).get(cookieName)?.value ?? "";
  const [expiry, nonce, signature, extra] = cookie.split(".");
  return !extra && Boolean(nonce && signature) && Number(expiry) > Date.now() / 1000 &&
    matches(signature, sign(`${expiry}.${nonce}`));
}

export async function requireAdmin() {
  if (!await hasAdminSession()) redirect("/admin/login");
}

export async function endAdminSession() {
  (await cookies()).set(cookieName, "", { path: "/admin", maxAge: 0 });
}
