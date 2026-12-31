ALTER TYPE "public"."admin_role" RENAME VALUE 'editor' TO 'admin';--> statement-breakpoint
ALTER TYPE "public"."admin_role" ADD VALUE 'moderator';--> statement-breakpoint
ALTER TYPE "public"."admin_role" ADD VALUE 'blogger';--> statement-breakpoint
ALTER TABLE "admin_accounts" ADD COLUMN "display_name" text;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "created_by" uuid;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_created_by_admin_accounts_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blog_posts_created_by_idx" ON "blog_posts" USING btree ("created_by");
