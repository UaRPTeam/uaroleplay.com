import { toPlainText } from "@portabletext/react";
import { cache } from "react";
import { findPublished, listPublished } from "../../lib/blog-data";
import type { BlogContent, BlogTextBlock } from "../../lib/blog-types";

export type { PostImage } from "../../lib/blog-types";

export type PostSummary = Omit<BlogContent, "body"> & {
  _id: string;
  slug: string;
  opening: BlogTextBlock | null;
};

export async function getPosts(): Promise<PostSummary[]> {
  const rows = await listPublished();
  return rows.map(({ id, slug, published: { body, ...post } }) => ({
    ...post,
    _id: id,
    slug,
    opening: body.find((block): block is BlogTextBlock =>
      block._type === "block" && Boolean(toPlainText(block).trim())
    ) ?? null,
  }));
}

export const getPost = cache(async (slug: string) => {
  const row = await findPublished(slug);
  return row?.published ?? null;
});

const dateFormatter = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "long",
  timeZone: "Europe/Kyiv",
});

export function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

export function postTitle(title: string | null) {
  return title?.trim() || "Стаття без назви";
}

export function postExcerpt(opening: BlogTextBlock | null) {
  if (!opening) return "";

  const text = toPlainText(opening).trim();
  if (text.length <= 180) return text;

  const boundary = text.lastIndexOf(" ", 180);
  return `${text.slice(0, boundary >= 140 ? boundary : 180).trimEnd()}…`;
}

export function readingTime(body: BlogContent["body"]) {
  const text = body ? toPlainText(body).trim() : "";
  return text ? Math.max(1, Math.ceil(text.split(/\s+/u).length / 200)) : null;
}
