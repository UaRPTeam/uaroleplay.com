import { loadEnvFile } from "node:process";
import pg from "pg";
import { z } from "zod";
import { hashAdminPassword } from "../lib/admin-password.mjs";

try {
  loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const email = z.email().max(254).parse(process.env.BLOG_ADMIN_EMAIL?.trim().toLowerCase());
const password = process.env.BLOG_ADMIN_PASSWORD;
if (!password || password.length < 32 || password.length > 512) {
  throw new Error("Set BLOG_ADMIN_PASSWORD to 32–512 characters.");
}

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL_UNPOOLED or DATABASE_URL.");

const reset = process.argv.includes("--reset");
const pool = new pg.Pool({ connectionString });
try {
  const passwordHash = await hashAdminPassword(password);
  const result = reset
    ? await pool.query(
      `WITH changed AS (
         UPDATE admin_accounts SET password_hash = $2
         WHERE email = $1 AND role = 'superadmin' RETURNING id
       ), revoked AS (
         DELETE FROM admin_sessions USING changed WHERE account_id = changed.id
       )
       SELECT EXISTS(SELECT 1 FROM changed) AS changed`,
      [email, passwordHash],
    )
    : await pool.query(
      `INSERT INTO admin_accounts (email, password_hash, role)
       VALUES ($1, $2, 'superadmin') ON CONFLICT (email) DO NOTHING
       RETURNING true AS changed`,
      [email, passwordHash],
    );
  if (result.rows[0]?.changed) console.log(reset ? "Superadmin password reset." : "Superadmin created.");
  else if (reset) throw new Error("No superadmin exists with this email.");
  else console.log("An account with this email already exists. Its password and role were preserved.");
} finally {
  await pool.end();
}
