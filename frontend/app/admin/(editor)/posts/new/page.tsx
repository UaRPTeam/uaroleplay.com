import Link from "next/link";
import { coverUploadConfigured } from "../../../../../lib/cloudinary";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { hasAdminPermission } from "../../../../../lib/admin-permissions";
import { emptyContent } from "../../../../../lib/blog-types";
import { changePost } from "../../../actions";
import PostForm from "../../../PostForm";
import styles from "../../../admin.module.css";

export default async function NewArticle() {
  const admin = await requireAdmin("writePosts");

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/posts">← До статей</Link>
      <h1>Нова стаття</h1>
      <PostForm coverUploadsEnabled={coverUploadConfigured()} action={changePost.bind(null, null, 0)} state="new"
        content={emptyContent} canPublish={hasAdminPermission(admin.role, "publishPosts")} />
    </section>
  );
}
