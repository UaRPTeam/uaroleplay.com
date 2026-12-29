import Link from "next/link";
import styles from "../../admin.module.css";

export default function ForbiddenPage() {
  return (
    <section className={styles.workspace}>
      <h1>Доступ обмежено</h1>
      <p>Вашій ролі недоступний цей розділ.</p>
      <Link className={styles.textLink} href="/admin">До огляду редакції</Link>
    </section>
  );
}
