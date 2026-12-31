import Link from "next/link";
import { notFound } from "next/navigation";
import { coverUploadConfigured } from "../../../../../lib/cloudinary";
import { requireAdmin } from "../../../../../lib/admin-auth";
import { hasAdminPermission } from "../../../../../lib/admin-permissions";
import { findAdminPost } from "../../../../../lib/blog-data";
import { postTitle } from "../../../../post/posts";
import { changePost } from "../../../actions";
import PostForm from "../../../PostForm";
import { publicationState } from "../../../PublicationPanel";
import styles from "../../../admin.module.css";

const messages = { "1": "Чернетку збережено.", publish: "Статтю опубліковано.", unpublish: "Статтю знято з публікації." };

export default async function EditArticle({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const admin = await requireAdmin("writePosts");
  const { id } = await params;
  const { saved } = await searchParams;
  const canPublish = hasAdminPermission(admin.role, "publishPosts");
  const post = await findAdminPost(id, canPublish ? null : admin.id);
  const content = post?.draft ?? post?.published;
  if (!post || !content) notFound();

  return (
    <section className={styles.workspace}>
      <Link className={styles.textLink} href="/admin/posts">← До статей</Link>
      <h1>{postTitle(content.title)}</h1>
      {saved && Object.hasOwn(messages, saved) && (
        <p role="status" className={styles.success}>{messages[saved as keyof typeof messages]}</p>
      )}
      <PostForm coverUploadsEnabled={coverUploadConfigured()} key={post.version} action={changePost.bind(null, id, post.version)}
        state={publicationState(post)} content={content} slug={post.slug} canPublish={canPublish} />
    </section>
  );
}
