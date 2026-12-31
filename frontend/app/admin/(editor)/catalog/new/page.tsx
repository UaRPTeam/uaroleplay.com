import { randomUUID } from "node:crypto";
import Link from "next/link";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { coverUploadConfigured } from "../../../../../lib/cloudinary";
import { CatalogGroupForm } from "../../../CatalogGroupForm";
import styles from "../../../admin.module.css";

export default async function NewCatalogGroup() {
  await requireAdmin("manageCatalog");

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/catalog">До каталогу груп</Link>
      <h1>Нова група</h1>
      <CatalogGroupForm id={randomUUID()} coverUploadsEnabled={coverUploadConfigured()} />
    </section>
  );
}
