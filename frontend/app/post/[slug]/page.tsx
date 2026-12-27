import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { legacyAlignments } from "../../../lib/blog-types";
import { publicPageMetadata } from "../../../lib/site-metadata";
import PostByline from "../PostByline";
import { getPost, postTitle, readingTime, type PostImage } from "../posts";
import styles from "../blog.module.css";

type PageProps = { params: Promise<{ slug: string }> };

function ArticleImage({ image, cover = false }: { image: PostImage; cover?: boolean }) {
  if (!image.url || !image.dimensions) return null;

  return (
    <figure className={cover ? styles.cover : styles.inlineImage}>
      <Image
        src={image.url}
        alt={image.alt ?? ""}
        width={image.dimensions.width}
        height={image.dimensions.height}
        sizes={cover ? "(max-width: 920px) 95vw, 880px" : "(max-width: 710px) 95vw, 672px"}
        preload={cover}
      />
    </figure>
  );
}

const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children, value }) => {
      const spans = value.children.filter((span) => span._type === "span" && span.text?.trim());
      const alignment = Object.entries(legacyAlignments).find(([mark]) =>
        spans.length > 0 && spans.every((span) => span.marks?.includes(mark))
      );
      return <p style={alignment ? { textAlign: alignment[1] } : undefined}>{children}</p>;
    },
    h1: ({ children }) => <h2>{children}</h2>,
  },
  marks: {
    alignLeft: ({ children }) => <>{children}</>,
    alignCenter: ({ children }) => <>{children}</>,
    alignRight: ({ children }) => <>{children}</>,
  },
  types: {
    image: ({ value }) => <ArticleImage image={value} />,
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) return {};

  return publicPageMetadata({
    path: `/post/${encodeURIComponent(slug)}`,
    title: `${postTitle(post.title)} | UaRP`,
    type: "article",
  });
}

export default async function PostDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) notFound();

  return (
    <article className={`story-page story-frame story-body ${styles.article}`}>
      <div className={styles.articleColumn}>
        <Link href="/post" className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> До блогу
        </Link>
        <header className={styles.articleHeader}>
          {post.categories.length > 0 && (
            <p className={styles.category}>{post.categories.join(" · ")}</p>
          )}
          <h1>{postTitle(post.title)}</h1>
          <PostByline post={post} minutes={readingTime(post.body)} />
        </header>
      </div>

      {post.cover && <ArticleImage image={post.cover} cover />}

      <div className={`${styles.articleColumn} ${styles.prose}`}>
        <PortableText value={post.body ?? []} components={portableTextComponents} />
      </div>
    </article>
  );
}
