import { fallbackGroups, type Group, type GroupDetails } from "../app/catalog/groups";
import { getPool } from "./db";

export type CatalogGroup = {
  id: string;
  content: GroupDetails;
  visible: boolean;
  version: number;
};

function isMissingTable(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "42P01";
}

export async function listPublicGroups(): Promise<Group[]> {
  if (!process.env.DATABASE_URL) return fallbackGroups;

  try {
    const { rows } = await getPool().query<Pick<CatalogGroup, "id" | "content">>(
      `SELECT id, content FROM catalog_groups WHERE visible
       ORDER BY lower(content->>'name'), id`,
    );
    return rows.map(({ id, content }) => ({ ...content, id }));
  } catch (error) {
    if (isMissingTable(error)) return fallbackGroups;
    throw error;
  }
}

export async function listCatalogGroups() {
  try {
    const { rows } = await getPool().query<CatalogGroup>(
      `SELECT id, content, visible, version FROM catalog_groups
       ORDER BY lower(content->>'name'), id`,
    );
    return rows;
  } catch (error) {
    if (isMissingTable(error)) return null;
    throw error;
  }
}

export async function findCatalogGroup(id: string) {
  const { rows: [group] } = await getPool().query<CatalogGroup>(
    "SELECT id, content, visible, version FROM catalog_groups WHERE id = $1",
    [id],
  );
  return group;
}

export async function saveCatalogGroup(id: string, version: number | null, content: GroupDetails, visible: boolean) {
  const result = version === null
    ? await getPool().query(
      "INSERT INTO catalog_groups (id, content, visible) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING",
      [id, content, visible],
    )
    : await getPool().query(
      `UPDATE catalog_groups SET content = $2, visible = $3, version = version + 1
       WHERE id = $1 AND version = $4`,
      [id, content, visible, version],
    );
  return result.rowCount === 1;
}
