import FormSelect from "../../../../components/forms/FormSelect";
import { FormButton, FormInput } from "../../../../components/forms/controls";
import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { hasAdminPermission } from "../../../../lib/admin-permissions";
import { listAdminPosts, type BlogRecord } from "../../../../lib/blog-data";
import { formatDate, postTitle } from "../../../post/posts";
import { DataTable } from "../../DataTable";
import { publicationLabels, publicationState } from "../../PublicationPanel";
import styles from "../../admin.module.css";

const statusOptions = { draft: publicationLabels.draft, published: publicationLabels.published, changed: publicationLabels.changed };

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
  searchParams: Promise<{ q?: string | string[]; status?: string }>;
}) {
  const admin = await requireAdmin("writePosts");
  const { q, status: selectedStatus } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 180) : "";
  const status = selectedStatus === "draft" || selectedStatus === "published" || selectedStatus === "changed" ? selectedStatus : "";
  const canPublish = hasAdminPermission(admin.role, "publishPosts");
  const rows = await listAdminPosts(query, status, canPublish ? null : admin.id);

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>{canPublish ? "Статті блогу" : "Мої статті"}</h1>
        <Link className={styles.primary} href="/admin/posts/new">Нова стаття</Link>
      </header>
      <form className={styles.search} role="search">
        <label htmlFor="article-search">Пошук за заголовком або адресою</label>
        <FormInput type="search" id="article-search" name="q" maxLength={180} defaultValue={query} />
        <FormSelect key={status} name="status" label="Статус" initialValue={status} options={statusOptions} />
        <FormButton type="submit">Застосувати</FormButton>
        {(query || status) && <Link className={styles.textLink} href="/admin/posts">Скинути фільтри</Link>}
      </form>
      <DataTable caption="Статті блогу" columns={columns} rows={rows}
        emptyText={query || status ? "За цим запитом нічого не знайдено." : "Створіть першу статтю блогу."} />
    </section>
  );
}
