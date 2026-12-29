import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { findAdminAccount } from "../../../../../lib/admin-accounts";
import { adminRoleLabels } from "../../../../../lib/admin-permissions";
import { AccountForm } from "../../../AccountForm";
import styles from "../../../admin.module.css";

export default async function EditAccount({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("manageAccounts");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const account = await findAdminAccount(id);
  if (!account) notFound();

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/accounts">До облікових записів</Link>
      <h1>Обліковий запис</h1>
      <p>{account.email} · {adminRoleLabels[account.role]}</p>
      {account.role === "superadmin"
        ? <p>Обліковим записом суперадміна керують на сервері.</p>
        : <AccountForm account={{ id: account.id, email: account.email, active: account.active }} />}
    </section>
  );
}
