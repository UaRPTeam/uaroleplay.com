import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { findAdminAccount } from "../../../../../lib/admin-accounts";
import { editorialRoles } from "../../../../../lib/editorial-roles";
import { AccountForm } from "../../../AccountForm";
import styles from "../../../admin.module.css";

export default async function EditAccount({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin("manageAccounts");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const account = await findAdminAccount(id);
  if (!account) notFound();

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/accounts">До облікових записів</Link>
      <h1>Обліковий запис</h1>
      <p>{account.email} · {editorialRoles[account.role].title}</p>
      {account.id === admin.id
        ? <p>Власний обліковий запис можна відновити на сервері.</p>
        : <AccountForm account={account} />}
    </section>
  );
}
