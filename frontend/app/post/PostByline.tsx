import Image from "next/image";
import { formatDate, type PostSummary } from "./posts";
import styles from "./blog.module.css";

type BylineProps = {
  post: Pick<PostSummary, "author" | "authorImage" | "publishedAt">;
  minutes?: number | null;
};

export default function PostByline({ post, minutes }: BylineProps) {
  const { author, authorImage, publishedAt } = post;
  const date = formatDate(publishedAt);

  if (!author && !date && !minutes) return null;

  return (
    <div className={styles.byline}>
      {author && (
        <span className={styles.author}>
          {authorImage && <Image src={authorImage} alt="" width={28} height={28} />}
          {author}
        </span>
      )}
      {date && publishedAt && <time dateTime={publishedAt}>{date}</time>}
      {minutes && <span>{minutes} хв читання</span>}
    </div>
  );
}
