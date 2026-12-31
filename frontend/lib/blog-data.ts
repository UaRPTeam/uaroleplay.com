import { getPool } from "./db";
import importedPosts from "../data/imported-posts.json";
import type { BlogContent } from "./blog-types";

export type BlogRecord = {
  id: string;
  slug: string;
  version: number;
  updated_at: Date;
  draft: BlogContent | null;
  published: BlogContent | null;
};

type PublishedRecord = { id: string; slug: string; published: BlogContent };

const publishedSnapshot = importedPosts.map(({ sourceId, slug, content }) => ({
  id: sourceId,
  slug,
  published: content as BlogContent,
})).sort((left, right) =>
  (right.published.publishedAt ?? "").localeCompare(left.published.publishedAt ?? "") ||
  left.slug.localeCompare(right.slug)
);

export async function listPublished() {
  if (!process.env.DATABASE_URL) return publishedSnapshot;

  const { rows } = await getPool().query<PublishedRecord>(
    `SELECT id, slug, published FROM blog_posts WHERE published IS NOT NULL
     ORDER BY published->>'publishedAt' DESC NULLS LAST, slug`
  );
  return rows;
}

export async function findPublished(slug: string) {
  if (!process.env.DATABASE_URL) return publishedSnapshot.find((post) => post.slug === slug) ?? null;

  const { rows } = await getPool().query<PublishedRecord>(
    "SELECT id, slug, published FROM blog_posts WHERE slug = $1 AND published IS NOT NULL",
    [slug]
  );
  return rows[0] ?? null;
}

export type AdminPostStatus = "" | "draft" | "published" | "changed";

export async function listAdminPosts(search: string, status: AdminPostStatus, creatorId: string | null) {
  const { rows } = await getPool().query<BlogRecord>(
    `SELECT id, slug, version, updated_at, draft, published FROM blog_posts
     WHERE ($1 = '' OR strpos(lower(coalesce(draft->>'title', published->>'title', '')), lower($1)) > 0
       OR strpos(lower(slug), lower($1)) > 0)
       AND ($2 = '' OR CASE WHEN published IS NULL THEN 'draft'
                            WHEN draft IS NOT NULL THEN 'changed' ELSE 'published' END = $2)
       AND ($3::uuid IS NULL OR created_by = $3)
     ORDER BY updated_at DESC, id`,
    [search, status, creatorId]
  );
  return rows;
}

export async function findAdminPost(id: string, creatorId: string | null) {
  const { rows } = await getPool().query<BlogRecord>(
    `SELECT id, slug, version, updated_at, draft, published FROM blog_posts
     WHERE id::text = $1 AND ($2::uuid IS NULL OR created_by = $2)`,
    [id, creatorId]
  );
  return rows[0] ?? null;
}

export async function createDraft(id: string, slug: string, content: BlogContent, creatorId: string) {
  await getPool().query(
    "INSERT INTO blog_posts (id, slug, draft, created_by) VALUES ($1, $2, $3, $4)",
    [id, slug, content, creatorId]
  );
}

export async function saveDraft(record: BlogRecord, content: BlogContent, creatorId: string | null) {
  const result = await getPool().query(
    `UPDATE blog_posts SET draft = $3, version = version + 1, updated_at = now()
     WHERE id = $1 AND version = $2 AND ($4::uuid IS NULL OR created_by = $4)`,
    [record.id, record.version, content, creatorId]
  );
  return result.rowCount === 1;
}

export async function publishDraft(record: BlogRecord, content: BlogContent) {
  const result = await getPool().query(
    `UPDATE blog_posts SET published = $3, draft = NULL, version = version + 1, updated_at = now()
     WHERE id = $1 AND version = $2 AND draft IS NOT NULL`,
    [record.id, record.version, content]
  );
  return result.rowCount === 1;
}

export async function unpublishPost(record: BlogRecord) {
  const result = await getPool().query(
    `UPDATE blog_posts SET draft = coalesce(draft, published), published = NULL,
       version = version + 1, updated_at = now()
     WHERE id = $1 AND version = $2 AND published IS NOT NULL`,
    [record.id, record.version]
  );
  return result.rowCount === 1;
}
