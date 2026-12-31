# UaRP frontend

Next.js serves the landing page, public blog and the blog editor. PostgreSQL stores drafts and published articles.

## Configure

Copy `.env.example` to `.env.local` for local development and fill in the values below. Set runtime variables in the hosting environment for deployment.

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional public origin for social previews. Defaults to `https://uaroleplay.com`. |
| `DATABASE_URL` | Pooled PostgreSQL connection string with TLS for Next.js. |
| `DATABASE_URL_UNPOOLED` | Direct PostgreSQL connection string with TLS for Drizzle migrations and the article import. These commands use `DATABASE_URL` if the direct URL is absent. |
| `BLOG_ADMIN_EMAIL` | Email for the superadmin provisioning command. |
| `BLOG_ADMIN_PASSWORD` | Superadmin password for provisioning, 32–512 characters. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary product environment name, required for cover uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API key for the same environment. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. Keep it on the server. |

Generate a superadmin password with `openssl rand -hex 32`. Use HTTPS in production. The provisioning variables are only needed for the CLI. The deployed app reads accounts and sessions from PostgreSQL.

## Set up and run

Use Node.js 24 LTS.

From `frontend/`:

```sh
npm ci
npm run blog:setup
npm run admin:account
npm run dev
```

`blog:setup` applies the Drizzle migrations and imports the three publicly available UaRP articles exported from Sanity. Their original slugs, publication dates, rich text and locally stored media are included. The import is transactional and can be rerun. It skips imported records by their original document ID, preserving edits made after migration. A slug collision with a separate record aborts the import for review. Private Sanity drafts were outside the public export.

Update `db/schema.ts` for schema changes. Run `npm run db:generate -- --name=<change>` to generate a migration, review the files in `drizzle/`, then apply them with `npm run db:migrate`. The initial migration also enrolls databases that already have the original `blog_posts` table.

Open `/admin` and sign in with an email and password. Superadmins manage accounts, roles, articles, and the catalog. Admins manage articles and the catalog. Moderators manage the catalog. Bloggers create and edit their own drafts for an admin to publish. The roles migration upgrades existing editors to admins with the same editorial access.

Bootstrap a superadmin with `npm run admin:account`. Superadmins can create, edit, disable, and reset other accounts in the dashboard. Account edits revoke the affected account’s sessions. Use `npm run admin:account -- --reset` for superadmin recovery.

New entries show the creator’s role portrait and optional public name once published. Later edits and publications preserve the original credit. Imported entries keep their existing attribution.

Save edits as drafts, then publish the saved draft from the publication panel. Readers see the last published copy until you publish the new draft. Removing a publication keeps an editable draft and its address. Existing cover images and author avatars are included in the import under `public/images/posts/`.

To add or replace a cover, select a JPG, PNG or WebP of up to 3 MB in the editor, add an alternative description, and save the draft. The server verifies and optimizes the image before uploading it to `uarp/blog/covers` in Cloudinary. Publish the draft to show the new cover on the blog. If the Cloudinary variables are missing, the editor still saves articles and can use existing covers.

With no `DATABASE_URL`, the public blog serves the three imported articles in read-only mode and the editor stays disabled. Initialize PostgreSQL with `npm run blog:setup` before setting `DATABASE_URL` on the host. Once configured, PostgreSQL provides the live content.

## Manage the catalog

Run `npm run db:migrate` on existing databases to create the catalog and import the existing Veloriya card. Superadmins, admins, and moderators can add or edit groups at `/admin/catalog`. A new group appears on `/catalog` once **Показувати в каталозі** is selected and the group is saved. Clear the checkbox and save to hide it. The same Cloudinary credentials enable optional cover uploads for groups.
