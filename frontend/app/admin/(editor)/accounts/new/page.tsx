import Link from "next/link";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { AccountForm } from "../../../AccountForm";
import styles from "../../../admin.module.css";

export default async function NewAccount() {
  await requireAdmin("manageAccounts");

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/accounts">До облікових записів</Link>
      <h1>Новий користувач</h1>
      <AccountForm />
    </section>
  );
}
