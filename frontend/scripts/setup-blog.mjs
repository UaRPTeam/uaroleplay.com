import { readFile } from "node:fs/promises";
import { loadEnvFile } from "node:process";
import pg from "pg";

try {
  loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before setting up the blog.");

const schema = await readFile(new URL("../data/posts.sql", import.meta.url), "utf8");
const snapshot = JSON.parse(await readFile(
  new URL("../data/imported-posts.json", import.meta.url), "utf8"
));

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const connection = await pool.connect();
try {
  await connection.query("BEGIN");
  await connection.query(schema);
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
