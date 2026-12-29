CREATE TABLE IF NOT EXISTS "blog_posts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"source_id" text,
	"draft" jsonb,
	"published" jsonb,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_key" UNIQUE("slug"),
	CONSTRAINT "blog_posts_source_id_key" UNIQUE("source_id"),
	CONSTRAINT "blog_posts_slug_check" CHECK (length("blog_posts"."slug") BETWEEN 1 AND 96 AND "blog_posts"."slug" !~ '[/[:space:]]'),
	CONSTRAINT "blog_posts_check" CHECK ("blog_posts"."draft" IS NOT NULL OR "blog_posts"."published" IS NOT NULL)
);
