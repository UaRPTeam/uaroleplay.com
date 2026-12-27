import { z } from "zod";
import { isSafeLink, type BlogContent } from "../../lib/blog-types";

const span = z.object({
  _type: z.literal("span"),
  _key: z.string().max(64),
  text: z.string().max(100_000),
  marks: z.array(z.string().max(64)).max(12),
});

const link = z.object({
  _type: z.literal("link"),
  _key: z.string().max(64),
  href: z.string().max(2048).refine(isSafeLink),
});

const block = z.object({
  _type: z.literal("block"),
  _key: z.string().max(64),
  style: z.enum(["normal", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote"]),
  children: z.array(span).max(500),
  markDefs: z.array(link).max(500),
  listItem: z.enum(["bullet", "number"]).optional(),
  level: z.number().int().min(1).max(10).optional(),
});

const image = z.object({
  _type: z.literal("image"),
  _key: z.string().max(64),
  url: z.string().regex(/^\/images\/posts\/[\w-]+\.(?:png|jpe?g|webp|gif)$/),
  alt: z.string().max(300).nullable(),
  dimensions: z.object({
    width: z.number().int().positive().max(20000),
    height: z.number().int().positive().max(20000),
  }).nullable(),
});

export function parseBody(input: string): BlogContent["body"] | null {
  if (input.length > 450_000) return null;

  try {
    const result = z.array(z.discriminatedUnion("_type", [block, image])).max(1500).safeParse(JSON.parse(input));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
