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
  state, dirty, pending,
}: { state: PublicationState; dirty: boolean; pending: boolean }) {
  const hasPublished = state === "published" || state === "changed";

  return (
    <aside className={styles.panel} aria-labelledby="publication-title">
      <h2 id="publication-title">Публікація</h2>
      <p className={styles.badge} data-state={state}>{publicationLabels[state]}</p>
      {pending && <p role="status">Зачекайте…</p>}
      {dirty && <p>Збережіть зміни, щоб опублікувати статтю.</p>}
      {state === "changed" && <p>Читачі бачать останню опубліковану версію.</p>}
      <button className={styles.primary} type="submit" name="operation" value="save" disabled={pending}>
        Зберегти чернетку
      </button>
      {(state === "draft" || state === "changed") && (
        <button className={styles.button} type="submit" name="operation" value="publish" disabled={pending || dirty}>
          {state === "changed" ? "Опублікувати зміни" : "Опублікувати"}
        </button>
      )}
      {hasPublished && (
        <button
          className={styles.button}
          type="submit"
          name="operation"
          value="unpublish"
          disabled={pending || dirty}
          onClick={(event) => {
            if (!window.confirm("Зняти статтю з публікації? Вона залишиться в чернетках.")) {
              event.preventDefault();
            }
          }}
        >
          Зняти з публікації
        </button>
      )}
    </aside>
  );
}
