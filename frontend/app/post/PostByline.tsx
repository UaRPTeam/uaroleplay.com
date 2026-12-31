import Image from "next/image";
import EditorialByline from "../../components/EditorialByline";
import { formatDate, type PostSummary } from "./posts";
import styles from "./blog.module.css";

type BylineProps = {
  post: Pick<PostSummary, "author" | "authorImage" | "publishedAt" | "credit">;
  minutes?: number | null;
};

export default function PostByline({ post, minutes }: BylineProps) {
  const { author, authorImage, publishedAt, credit } = post;
  const date = formatDate(publishedAt);

  if (!author && !date && !minutes && !credit) return null;

  return (
    <div className={styles.byline}>
      {author && author !== credit?.name && (
        <span className={styles.author}>
          {authorImage && <Image src={authorImage} alt="" width={28} height={28} />}
          {author}
        </span>
      )}
      {credit && <EditorialByline credit={credit} />}
      {date && publishedAt && <time dateTime={publishedAt}>{date}</time>}
      {minutes && <span>{minutes} хв читання</span>}
    </div>
  );
}
