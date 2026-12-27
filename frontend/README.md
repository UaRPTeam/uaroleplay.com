# UaRP frontend

Next.js serves the landing page, public blog and the blog editor. PostgreSQL stores drafts and published articles.

## Configure

Set the following environment variables in `frontend/.env.local` for local development, or in the hosting environment for deployment:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional public origin for social previews. Defaults to `https://uaroleplay.com`. |
| `DATABASE_URL` | PostgreSQL connection string. For Neon, use the project’s connection string with TLS. |
| `BLOG_ADMIN_PASSWORD` | A unique random password for the editorial team, at least 32 characters. |
| `BLOG_SESSION_SECRET` | A separate random value of at least 32 characters for session signing. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary product environment name, required for cover uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API key for the same environment. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. Keep it on the server. |

Generate each secret separately with `openssl rand -hex 32`. Use HTTPS in production and share the editorial password through a password manager.

## Set up and run

From `frontend/`:

```sh
npm ci
npm run blog:setup
npm run dev
```

`blog:setup` creates the table and imports the three publicly available UaRP articles exported from Sanity. Their original slugs, publication dates, rich text and locally stored media are included. The import is transactional and can be rerun. It skips imported records by their original document ID, preserving edits made after migration. A slug collision with a separate record aborts the import for review. Private Sanity drafts were outside the public export.

Open `/admin` to sign in. Save edits as drafts, then publish the saved draft from the publication panel. Readers see the last published copy until you publish the new draft. Removing a publication keeps an editable draft and its address. Existing cover images and author avatars are included in the import under `public/images/posts/`.

To add or replace a cover, select a JPG, PNG or WebP of up to 3 MB in the editor, add an alternative description, and save the draft. The server verifies and optimizes the image before uploading it to `uarp/blog/covers` in Cloudinary. Publish the draft to show the new cover on the blog. If the Cloudinary variables are missing, the editor still saves articles and can use existing covers.

With no `DATABASE_URL`, the public blog serves the three imported articles in read-only mode and the editor stays disabled. Initialize PostgreSQL with `npm run blog:setup` before setting `DATABASE_URL` on the host. Once configured, PostgreSQL provides the live content.
