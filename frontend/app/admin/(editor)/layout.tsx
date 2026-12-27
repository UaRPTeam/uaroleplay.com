import Link from "next/link";
import { requireAdmin } from "../../../lib/admin-auth";
import { signOut } from "../actions";
import styles from "../admin.module.css";

export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className={styles.admin}>
      <nav className={styles.bar} aria-label="Редакція блогу">
        <Link href="/admin/posts">Статті</Link>
        <form action={signOut}><button type="submit" className={styles.button}>Вийти</button></form>
      </nav>
      {children}
    </div>
  );
}
