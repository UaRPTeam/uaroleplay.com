import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { listCatalogGroups, type CatalogGroup } from "../../../../lib/catalog-data";
import { platforms, recruitmentLabels } from "../../../catalog/groups";
import { DataTable } from "../../DataTable";
import styles from "../../admin.module.css";

const columns = [
  {
    id: "name", label: "Група", isRowHeader: true,
    render: ({ id, content }: CatalogGroup) => (
      <Link className={styles.textLink} href={`/admin/catalog/${id}`}>{content.name}</Link>
    ),
  },
  { id: "platform", label: "Платформа", render: ({ content }: CatalogGroup) => platforms[content.platform] },
  { id: "recruitment", label: "Набір", render: ({ content }: CatalogGroup) => recruitmentLabels[content.recruitment] },
  {
    id: "visibility", label: "Видимість",
    render: ({ visible }: CatalogGroup) => (
      <span className={styles.badge} data-state={visible ? "published" : "draft"}>
        {visible ? "Видима" : "Прихована"}
      </span>
    ),
  },
];

export default async function AdminCatalog() {
  await requireAdmin("manageCatalog");
  const groups = await listCatalogGroups();

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>Каталог груп</h1>
        {groups && <Link className={styles.primary} href="/admin/catalog/new">Додати групу</Link>}
      </header>
      {groups ? (
        <DataTable caption="Групи в каталозі" columns={columns} rows={groups} emptyText="У каталозі ще немає груп." />
      ) : (
        <p role="status">Щоб керувати каталогом, застосуйте міграції бази даних командою <code>npm run db:migrate</code>.</p>
      )}
    </section>
  );
}
