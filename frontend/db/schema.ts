import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgEnum, pgTable, boolean, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { BlogContent } from "../lib/blog-types";
import type { GroupDetails } from "../app/catalog/groups";
import { adminRoles } from "../lib/admin-permissions";

export const blogPosts = pgTable("blog_posts", {
  id: uuid().primaryKey(),
  slug: text().notNull().unique("blog_posts_slug_key"),
  sourceId: text("source_id").unique("blog_posts_source_id_key"),
  createdBy: uuid("created_by").references(() => adminAccounts.id, { onDelete: "set null" }),
  draft: jsonb().$type<BlogContent>(),
  published: jsonb().$type<BlogContent>(),
  version: integer().notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("blog_posts_slug_check", sql`length(${table.slug}) BETWEEN 1 AND 96 AND ${table.slug} !~ '[/[:space:]]'`),
  check("blog_posts_check", sql`${table.draft} IS NOT NULL OR ${table.published} IS NOT NULL`),
  index("blog_posts_created_by_idx").on(table.createdBy),
]);

export const adminRole = pgEnum("admin_role", adminRoles);

export const adminAccounts = pgTable("admin_accounts", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  displayName: text("display_name"),
  passwordHash: text("password_hash").notNull(),
  role: adminRole().notNull(),
  active: boolean().notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  accountId: uuid("account_id").notNull().references(() => adminAccounts.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [
  index("admin_sessions_account_idx").on(table.accountId),
  index("admin_sessions_expiry_idx").on(table.expiresAt),
]);

export const adminLoginAttempts = pgTable("admin_login_attempts", {
  key: text().primaryKey(),
  attempts: integer().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const catalogGroups = pgTable("catalog_groups", {
  id: uuid().primaryKey(),
  content: jsonb().$type<GroupDetails>().notNull(),
  visible: boolean().notNull().default(false),
  version: integer().notNull().default(1),
});
