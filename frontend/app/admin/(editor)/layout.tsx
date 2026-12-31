import { LogOut } from "lucide-react";
import Link from "next/link";
import { FormButton } from "../../../components/forms/controls";
import EditorialPortrait from "../../../components/EditorialPortrait";
import { requireAdmin } from "../../../lib/admin-auth";
import { editorialRoles } from "../../../lib/editorial-roles";
import { AdminNav } from "../AdminNav";
import { signOut } from "../auth-actions";
import styles from "../admin.module.css";

export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin("viewOverview");

  return (
    <div className={styles.admin}>
      <aside className={styles.sidebar}>
        <Link href="/" className={styles.brand}>UaRP <span>Редакція сайту</span></Link>
        <AdminNav role={admin.role} />
        <div className={styles.signedIn}>
          <EditorialPortrait role={admin.role} size={144} className={styles.sidebarPortrait} />
          <div className={styles.signedInIdentity}>
            <p>{admin.display_name || admin.email}</p>
            <p>{editorialRoles[admin.role].title}</p>
          </div>
          <form action={signOut}>
            <FormButton type="submit"><LogOut aria-hidden="true" /> Вийти</FormButton>
          </form>
        </div>
      </aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
