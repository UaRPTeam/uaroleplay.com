import { getPool } from "./db";
import type { AdminRole } from "./admin-permissions";

export type AdminAccount = {
  id: string;
  email: string;
  role: AdminRole;
  active: boolean;
  last_login_at: Date | null;
};

const fields = "id, email, role, active, last_login_at";

export async function listAdminAccounts() {
  const { rows } = await getPool().query<AdminAccount>(
    `SELECT ${fields} FROM admin_accounts ORDER BY role, email`,
  );
  return rows;
}

export async function findAdminAccount(id: string) {
  const { rows } = await getPool().query<AdminAccount>(
    `SELECT ${fields} FROM admin_accounts WHERE id = $1`, [id],
  );
  return rows[0] ?? null;
}

export async function createEditor(email: string, passwordHash: string, active: boolean) {
  await getPool().query(
    "INSERT INTO admin_accounts (email, password_hash, role, active) VALUES ($1, $2, 'editor', $3)",
    [email, passwordHash, active],
  );
}

export async function updateEditor(id: string, email: string, passwordHash: string | null, active: boolean) {
  const { rows } = await getPool().query<{ updated: boolean }>(
    `WITH changed AS (
       UPDATE admin_accounts
       SET email = $2, password_hash = coalesce($3, password_hash), active = $4
       WHERE id = $1 AND role = 'editor'
       RETURNING id
     ), revoked AS (
       DELETE FROM admin_sessions USING changed WHERE account_id = changed.id
     )
     SELECT EXISTS(SELECT 1 FROM changed) AS updated`,
    [id, email, passwordHash, active],
  );
  return rows[0].updated;
}
