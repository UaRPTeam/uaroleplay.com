import { FormButton, FormInput } from "../../../../components/forms/controls";
import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { listAdminPosts, type BlogRecord } from "../../../../lib/blog-data";
import { formatDate, postTitle } from "../../../post/posts";
import { DataTable } from "../../DataTable";
import { publicationLabels, publicationState } from "../../PublicationPanel";
import styles from "../../admin.module.css";

const columns = [
  {
    id: "title",
    label: "Заголовок",
    isRowHeader: true,
    render: (row: BlogRecord) => (
      <Link className={styles.textLink} href={`/admin/posts/${row.id}`}>
        {postTitle((row.draft ?? row.published)?.title ?? null)}
      </Link>
    ),
  },
  {
    id: "status",
    label: "Статус",
    render: (row: BlogRecord) => {
      const state = publicationState(row);
      return <span className={styles.badge} data-state={state}>{publicationLabels[state]}</span>;
    },
  },
  {
    id: "updated",
    label: "Оновлено",
    render: (row: BlogRecord) => formatDate(row.updated_at.toISOString()),
  },
  {
    id: "public",
    label: "На сайті",
    render: (row: BlogRecord) => row.published ? (
      <Link className={styles.textLink} href={`/post/${encodeURIComponent(row.slug)}`}>Відкрити<span className="sr-only"> {postTitle(row.published.title)}</span></Link>
    ) : "—",
  },
];

export default async function AdminPosts({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 180) : "";
  const rows = await listAdminPosts(query);

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>Статті блогу</h1>
        <Link className={styles.primary} href="/admin/posts/new">Нова стаття</Link>
      </header>
      <form className={styles.search} role="search">
        <label htmlFor="article-search">Пошук за заголовком або адресою</label>
        <FormInput type="search" id="article-search" name="q" maxLength={180} defaultValue={query} />
        <FormButton type="submit">Шукати</FormButton>
        {query && <Link className={styles.textLink} href="/admin/posts">Очистити пошук</Link>}
      </form>
      <DataTable caption="Статті блогу" columns={columns} rows={rows}
        emptyText={query ? "За цим запитом нічого не знайдено." : "Створіть першу статтю блогу."} />
    </section>
  );
}
