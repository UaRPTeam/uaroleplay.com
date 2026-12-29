import { Pool } from "pg";

const runtime = globalThis as typeof globalThis & { blogPool?: Pool };

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");

  runtime.blogPool ??= new Pool({ connectionString, max: 5 });
  return runtime.blogPool;
}
