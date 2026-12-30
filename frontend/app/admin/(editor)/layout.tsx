import { LogOut } from "lucide-react";
import Link from "next/link";
import { FormButton } from "../../../components/forms/controls";
import { requireAdmin } from "../../../lib/admin-auth";
import { adminRoleLabels, hasAdminPermission } from "../../../lib/admin-permissions";
import { AdminNav } from "../AdminNav";
import { signOut } from "../auth-actions";
import styles from "../admin.module.css";

export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin("viewOverview");

  return (
    <div className={styles.admin}>
      <aside className={styles.sidebar}>
        <Link href="/" className={styles.brand}>UaRP <span>Редакція блогу</span></Link>
        <AdminNav canManageAccounts={hasAdminPermission(admin.role, "manageAccounts")} />
        <div className={styles.signedIn}>
          <p>{admin.email}</p>
          <p>{adminRoleLabels[admin.role]}</p>
          <form action={signOut}>
            <FormButton type="submit"><LogOut aria-hidden="true" /> Вийти</FormButton>
          </form>
        </div>
      </aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
