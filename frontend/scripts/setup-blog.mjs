import { readFile } from "node:fs/promises";
import { loadEnvFile } from "node:process";
import pg from "pg";

try {
  loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL_UNPOOLED or DATABASE_URL before importing blog posts.");
const snapshot = JSON.parse(await readFile(
  new URL("../data/imported-posts.json", import.meta.url), "utf8"
));

const pool = new pg.Pool({ connectionString });
const connection = await pool.connect();
try {
  await connection.query("BEGIN");
  let imported = 0;
  for (const post of snapshot) {
    const result = await connection.query(
      `INSERT INTO blog_posts (id, slug, source_id, published, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4)
       ON CONFLICT (source_id) DO NOTHING`,
      [post.slug, post.sourceId, post.content, post.updatedAt]
    );
    imported += result.rowCount;
  }
  await connection.query("COMMIT");
  console.log(`Imported ${imported} of ${snapshot.length} UaRP posts. Previously imported posts kept their edits.`);
} catch (error) {
  await connection.query("ROLLBACK");
  throw error;
} finally {
  connection.release();
  await pool.end();
}
