import Image from "next/image";
import Link from "next/link";
import MascotArt from "../../components/MascotArt";
import StoryHero, { storyArt } from "../../components/StoryHero";
import StoryReveal from "../../components/StoryReveal";
import PostByline from "./PostByline";
import { getPosts, postExcerpt, postTitle, type PostSummary } from "./posts";
import styles from "./blog.module.css";
import { publicPageMetadata } from "../../lib/site-metadata";

export const metadata = publicPageMetadata({
  path: "/post",
  title: "Блог | UaRP",
  description: "Поради про текстові рольові ігри та матеріали спільноти UaRP.",
});

export const dynamic = "force-dynamic";

function PostCard({ post, featured = false }: { post: PostSummary; featured?: boolean }) {
  const excerpt = postExcerpt(post.opening);
  const category = post.categories[0];

  return (
    <article className={featured ? styles.featured : styles.row}>
      {post.cover?.url && (
        <div className={styles.thumbnail} data-story-reveal={featured ? "art" : undefined}>
          <Image
            src={post.cover.url}
            alt=""
            fill
            loading="lazy"
            sizes={featured ? "(max-width: 700px) 95vw, 52vw" : "160px"}
          />
        </div>
      )}
      <div className={styles.cardCopy} data-story-reveal={featured ? "rise" : undefined}>
        {category && <p className={styles.category}>{category}</p>}
        <h2>
          <Link href={`/post/${encodeURIComponent(post.slug)}`}>{postTitle(post.title)}</Link>
        </h2>
        {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
        <PostByline post={post} />
      </div>
    </article>
  );
}

export default async function BlogPage() {
  const posts = await getPosts();
  const featured = posts.find((post) => post.cover?.url);
  const remainingPosts = posts.filter((post) => post !== featured);

  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.journal} title="Блог UaRP"
        intro="Поради для гравців і матеріали українськомовної рольової спільноти." />
      <StoryReveal className={`story-frame story-body ${styles.blog}`}>
        <div className="story-illustrated-heading">
          <h2 className="story-title" data-story-reveal="rise">Статті блогу</h2>
          <MascotArt name="journal" />
        </div>
        {featured && <PostCard post={featured} featured />}
        {remainingPosts.length > 0 && (
          <ul className={styles.postList} aria-label="Статті блогу">
            {remainingPosts.map((post) => (
              <li key={post._id}><PostCard post={post} /></li>
            ))}
          </ul>
        )}
        {posts.length === 0 && (
          <p className={styles.empty}>У блозі ще немає опублікованих матеріалів.</p>
        )}
      </StoryReveal>
    </div>
  );
}
