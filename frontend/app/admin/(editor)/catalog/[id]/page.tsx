import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { findCatalogGroup } from "../../../../../lib/catalog-data";
import { coverUploadConfigured } from "../../../../../lib/cloudinary";
import { CatalogGroupForm } from "../../../CatalogGroupForm";
import styles from "../../../admin.module.css";

export default async function EditCatalogGroup({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin("manageCatalog");
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();
  const group = await findCatalogGroup(id);
  if (!group) notFound();

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/catalog">До каталогу груп</Link>
      <h1>{group.content.name}</h1>
      {saved === "1" && <p className={styles.success} role="status">Групу збережено.</p>}
      <CatalogGroupForm key={group.version} id={group.id} group={group} coverUploadsEnabled={coverUploadConfigured()} />
    </section>
  );
}
