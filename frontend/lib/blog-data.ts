import { Pool } from "pg";
import importedPosts from "../data/imported-posts.json";
import type { BlogContent } from "./blog-types";

type BlogGlobal = typeof globalThis & { blogPool?: Pool };

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required to load the blog.");

  const runtime = globalThis as BlogGlobal;
  runtime.blogPool ??= new Pool({ connectionString, max: 5 });
  return runtime.blogPool;
}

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

export async function listAdminPosts(search: string) {
  const { rows } = await getPool().query<BlogRecord>(
    `SELECT id, slug, version, updated_at, draft, published FROM blog_posts
     WHERE $1 = '' OR strpos(lower(coalesce(draft->>'title', published->>'title', '')), lower($1)) > 0
       OR strpos(lower(slug), lower($1)) > 0
     ORDER BY updated_at DESC, id`,
    [search]
  );
  return rows;
}

export async function findAdminPost(id: string) {
  const { rows } = await getPool().query<BlogRecord>(
    "SELECT id, slug, version, updated_at, draft, published FROM blog_posts WHERE id::text = $1",
    [id]
  );
  return rows[0] ?? null;
}

export async function createDraft(id: string, slug: string, content: BlogContent) {
  await getPool().query(
    "INSERT INTO blog_posts (id, slug, draft) VALUES ($1, $2, $3)",
    [id, slug, content]
  );
}

export async function saveDraft(record: BlogRecord, content: BlogContent) {
  const result = await getPool().query(
    `UPDATE blog_posts SET draft = $3, version = version + 1, updated_at = now()
     WHERE id = $1 AND version = $2`,
    [record.id, record.version, content]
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
