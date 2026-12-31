import type { PortableTextBlock } from "@portabletext/react";
import type { EditorialCredit } from "./editorial-roles";

export type PostImage = {
  url: string | null;
  alt: string | null;
  dimensions: { width: number; height: number } | null;
};

export type BodyImage = PostImage & { _type: "image"; _key: string };

export const legacyAlignments = {
  alignLeft: "left",
  alignCenter: "center",
  alignRight: "right",
} as const;

export type BlogTextBlock = Omit<PortableTextBlock, "_type" | "children"> & {
  _type: "block";
  children: { _type: "span"; _key: string; text: string; marks?: string[] }[];
};

export type BlogContent = {
  credit?: EditorialCredit;
  title: string | null;
  publishedAt: string | null;
  author: string | null;
  authorImage: string | null;
  categories: string[];
  cover: PostImage | null;
  body: (BlogTextBlock | BodyImage)[];
};

export const emptyContent: BlogContent = {
  title: null,
  publishedAt: null,
  author: null,
  authorImage: null,
  categories: [],
  cover: null,
  body: [],
};

export function isSafeLink(href: unknown): href is string {
  return typeof href === "string" && /^(https?:\/\/|mailto:)/i.test(href);
}
