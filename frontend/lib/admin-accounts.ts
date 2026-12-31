import { getPool } from "./db";
import type { AdminRole } from "./admin-permissions";
import { verifyAdminPassword } from "./admin-password.mjs";

export type AdminAccount = {
  id: string;
  email: string;
  display_name: string | null;
  role: AdminRole;
  active: boolean;
  last_login_at: Date | null;
};

const fields = "id, email, display_name, role, active, last_login_at";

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

export async function writeAdminAccount(actorId: string, id: string | null, {
  email, displayName, role, active, passwordHash, currentPassword,
}: {
  email: string;
  displayName: string | null;
  role: AdminRole;
  active: boolean;
  passwordHash: string | null;
  currentPassword?: string;
}) {
  const ownAccount = id === actorId;
  if ((ownAccount && (!currentPassword || role !== "superadmin" || !active)) ||
      (id === null && passwordHash === null)) return false;

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // Keep the acting superadmin active until the write commits, including concurrent edits of two superadmins.
    const { rows } = await client.query<Pick<AdminAccount, "id" | "role" | "active">>(
      "SELECT id, role, active FROM admin_accounts WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE",
      [id ? [actorId, id] : [actorId]],
    );
    const actor = rows.find((row) => row.id === actorId);
    if (!actor?.active || actor.role !== "superadmin" || (id && !rows.some((row) => row.id === id))) {
      await client.query("ROLLBACK");
      return false;
    }

    if (ownAccount && currentPassword) {
      const { rows: [account] } = await client.query<{ password_hash: string }>(
        "SELECT password_hash FROM admin_accounts WHERE id = $1", [actorId],
      );
      if (!await verifyAdminPassword(currentPassword, account?.password_hash)) {
        await client.query("ROLLBACK");
        return false;
      }
    }

    if (id) {
      await client.query(
        `UPDATE admin_accounts
         SET email = $2, display_name = $3, role = $4, active = $5, password_hash = coalesce($6, password_hash)
         WHERE id = $1`,
        [id, email, displayName, role, active, passwordHash],
      );
      await client.query("DELETE FROM admin_sessions WHERE account_id = $1", [id]);
    } else {
      await client.query(
        "INSERT INTO admin_accounts (email, display_name, role, active, password_hash) VALUES ($1, $2, $3, $4, $5)",
        [email, displayName, role, active, passwordHash],
      );
    }

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
