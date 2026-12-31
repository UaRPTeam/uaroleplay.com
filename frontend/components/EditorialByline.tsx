import { editorialRoles, type EditorialCredit } from "../lib/editorial-roles";
import EditorialPortrait from "./EditorialPortrait";
import styles from "./EditorialByline.module.css";

export default function EditorialByline({ credit }: { credit: EditorialCredit }) {
  const title = editorialRoles[credit.role].title;
  return (
    <span className={styles.byline}>
      <EditorialPortrait role={credit.role} size={34} />
      <span>{credit.name ? `${credit.name} · ${title}` : title}</span>
    </span>
  );
}
