import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { getPool } from "../../../../lib/db";
import styles from "../../admin.module.css";

export default async function AdminOverview() {
  await requireAdmin("viewOverview");
  const { rows: [counts] } = await getPool().query<{ drafts: number; published: number; total: number }>(
    `SELECT count(*)::int AS total,
      (count(*) FILTER (WHERE draft IS NOT NULL))::int AS drafts,
      (count(*) FILTER (WHERE published IS NOT NULL))::int AS published
     FROM blog_posts`,
  );

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>Огляд редакції</h1>
        <Link className={styles.primary} href="/admin/posts/new">Нова стаття</Link>
      </header>
      <dl className={styles.overviewGrid}>
        <div className={styles.panel}><dt>Усі статті</dt><dd>{counts.total}</dd></div>
        <div className={styles.panel}><dt>Чернетки</dt><dd>{counts.drafts}</dd></div>
        <div className={styles.panel}><dt>Опубліковано</dt><dd>{counts.published}</dd></div>
      </dl>
      <Link className={styles.textLink} href="/admin/posts">Перейти до списку статей</Link>
    </section>
  );
}
