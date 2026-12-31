import { FormButton } from "../../components/forms/controls";
import UnpublishButton from "./UnpublishButton";
import styles from "./admin.module.css";

// Publication states adapted from MontrealHouse's draft/publication panel.
export type PublicationState = "new" | "draft" | "published" | "changed";
export const publicationLabels: Record<PublicationState, string> = {
  new: "Нова стаття",
  draft: "Чернетка",
  published: "Опубліковано",
  changed: "Є неопубліковані зміни",
};

export function publicationState(record: { draft: unknown; published: unknown } | null): PublicationState {
  if (!record) return "new";
  if (!record.published) return "draft";
  return record.draft ? "changed" : "published";
}

export default function PublicationPanel({
  state, dirty, pending, canPublish,
}: { state: PublicationState; dirty: boolean; pending: boolean; canPublish: boolean }) {
  const hasPublished = state === "published" || state === "changed";

  return (
    <aside className={styles.panel} aria-labelledby="publication-title">
      <h2 id="publication-title">Публікація</h2>
      <p className={styles.badge} data-state={state}>{publicationLabels[state]}</p>
      {pending && <p role="status">Зачекайте…</p>}
      {canPublish && dirty && <p>Збережіть зміни, щоб опублікувати статтю.</p>}
      {!canPublish && <p>Адмін може опублікувати вашу збережену чернетку.</p>}
      {state === "changed" && <p>Читачі бачать останню опубліковану версію.</p>}
      <FormButton tone="primary" type="submit" name="operation" value="save" disabled={pending}>
        Зберегти чернетку
      </FormButton>
      {canPublish && (state === "draft" || state === "changed") && (
        <FormButton type="submit" name="operation" value="publish" disabled={pending || dirty}>
          {state === "changed" ? "Опублікувати зміни" : "Опублікувати"}
        </FormButton>
      )}
      {canPublish && hasPublished && <UnpublishButton disabled={pending || dirty} />}
    </aside>
  );
}
