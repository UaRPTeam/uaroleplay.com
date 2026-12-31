import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { hasAdminPermission } from "../../../../lib/admin-permissions";
import { listCatalogGroups } from "../../../../lib/catalog-data";
import { getPool } from "../../../../lib/db";
import styles from "../../admin.module.css";

export default async function AdminOverview() {
  const admin = await requireAdmin("viewOverview");
  if (!hasAdminPermission(admin.role, "writePosts")) {
    const groups = await listCatalogGroups();
    const visible = groups?.filter((group) => group.visible).length ?? 0;
    return (
      <section className={styles.workspace}>
        <header className={styles.pageHeader}>
          <h1>Огляд редакції</h1>
          {groups && <Link className={styles.primary} href="/admin/catalog/new">Додати групу</Link>}
        </header>
        {groups && (
          <dl className={styles.overviewGrid}>
            <div className={styles.panel}><dt>Усі групи</dt><dd>{groups.length}</dd></div>
            <div className={styles.panel}><dt>Видимі</dt><dd>{visible}</dd></div>
            <div className={styles.panel}><dt>Приховані</dt><dd>{groups.length - visible}</dd></div>
          </dl>
        )}
        <Link className={styles.textLink} href="/admin/catalog">Перейти до каталогу</Link>
      </section>
    );
  }

  const canPublish = hasAdminPermission(admin.role, "publishPosts");
  const { rows: [counts] } = await getPool().query<{ drafts: number; published: number; total: number }>(
    `SELECT count(*)::int AS total,
      (count(*) FILTER (WHERE draft IS NOT NULL))::int AS drafts,
      (count(*) FILTER (WHERE published IS NOT NULL))::int AS published
     FROM blog_posts WHERE ($1::uuid IS NULL OR created_by = $1)`,
    [canPublish ? null : admin.id],
  );

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>Огляд редакції</h1>
        <Link className={styles.primary} href="/admin/posts/new">Нова стаття</Link>
      </header>
      <dl className={styles.overviewGrid}>
        <div className={styles.panel}><dt>{canPublish ? "Усі статті" : "Мої статті"}</dt><dd>{counts.total}</dd></div>
        <div className={styles.panel}><dt>Чернетки</dt><dd>{counts.drafts}</dd></div>
        <div className={styles.panel}><dt>Опубліковано</dt><dd>{counts.published}</dd></div>
      </dl>
      <Link className={styles.textLink} href="/admin/posts">Перейти до списку статей</Link>
    </section>
  );
}
