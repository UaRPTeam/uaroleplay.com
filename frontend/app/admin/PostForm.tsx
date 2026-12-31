"use client";

import { FormButton, FormCheckbox, FormFile, FormInput } from "../../components/forms/controls";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import type { BlogContent } from "../../lib/blog-types";
import { coverAltMaxLength, coverMaxBytes, coverMimeTypes } from "../../lib/cover-upload";
import type { ActionResult } from "./actions";
import PublicationPanel, { type PublicationState } from "./PublicationPanel";
import RichTextEditor from "./RichTextEditor";
import styles from "./admin.module.css";

export default function PostForm({
  content, slug, state, action, coverUploadsEnabled, canPublish,
}: {
  content: BlogContent;
  slug?: string;
  state: PublicationState;
  coverUploadsEnabled: boolean;
  canPublish: boolean;
  action: (previous: ActionResult, data: FormData) => Promise<ActionResult>;
}) {
  const initial = {
    title: content.title ?? "",
    slug: slug ?? "",
    author: content.author ?? "",
    categories: content.categories.join(", "),
  };
  const [fields, setFields] = useState(initial);
  const [body, setBody] = useState("");
  const initialAlt = content.cover?.alt ?? "";
  const [coverAlt, setCoverAlt] = useState(initialAlt);
  const [selectedCover, setSelectedCover] = useState<{ file: File; preview: string } | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverError, setCoverError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [result, submit, pending] = useActionState(action, { error: "" });

  useEffect(() => {
    const form = formRef.current;
    if (!form || !selectedCover) return;

    // React may reset the file input after a failed save. Keep the selected file for retries.
    function retainFile(event: FormDataEvent) {
      if (event.formData.get("operation") === "save" && selectedCover) {
        event.formData.set("coverFile", selectedCover.file);
      }
    }

    form.addEventListener("formdata", retainFile);
    return () => {
      form.removeEventListener("formdata", retainFile);
      URL.revokeObjectURL(selectedCover.preview);
    };
  }, [selectedCover]);

  const coverPreview = selectedCover?.preview ?? (removeCover ? null : content.cover?.url);
  const dirty = body !== "" || selectedCover !== null || removeCover || coverAlt !== initialAlt ||
    Object.entries(initial).some(([key, value]) => fields[key as keyof typeof fields] !== value);

  function selectCover(file: File | undefined) {
    if (!file) return;
    if (file.size > coverMaxBytes || file.size === 0) {
      setSelectedCover(null);
      setCoverError("Виберіть зображення розміром до 3 МБ.");
      if (coverInput.current) coverInput.current.value = "";
      return;
    }
    setCoverError("");
    setRemoveCover(false);
    setSelectedCover({ file, preview: URL.createObjectURL(file) });
  }

  return (
    <form ref={formRef} action={submit} noValidate className={styles.editGrid}>
      <fieldset className={styles.fields} disabled={pending}>
        <legend className="sr-only">Поля статті</legend>
        {result.error && <p className={styles.error} role="alert">{result.error}</p>}
        <label>
          Заголовок
          <FormInput name="title" maxLength={180} value={fields.title} onChange={(event) => setFields({ ...fields, title: event.target.value })} />
        </label>
        <label>
          Адреса статті
          <FormInput name="slug" value={fields.slug} readOnly={Boolean(slug)} maxLength={96} required
            aria-describedby="slug-help" onChange={(event) => setFields({ ...fields, slug: event.target.value })} />
        </label>
        <p className={styles.hint} id="slug-help">
          {slug ? `/post/${slug}` : "Латинські літери, цифри й дефіси. Адреса фіксується після збереження."}
        </p>
        <label>
          Автор
          <FormInput name="author" maxLength={100} value={fields.author} onChange={(event) => setFields({ ...fields, author: event.target.value })} />
        </label>
        <label>
          Категорії через кому
          <FormInput name="categories" maxLength={300} value={fields.categories} onChange={(event) => setFields({ ...fields, categories: event.target.value })} />
        </label>
        <section className={styles.coverField} aria-labelledby="editor-cover-title">
          <h2 id="editor-cover-title">Обкладинка</h2>
          {coverPreview && (
            <div className={styles.coverPreview}>
              <Image src={coverPreview} alt={coverAlt} fill sizes="(max-width: 420px) 90vw, 320px"
                unoptimized={Boolean(selectedCover)} />
            </div>
          )}
          {coverUploadsEnabled ? (
            <FormFile
              ref={coverInput}
              name="coverFile"
              filename={selectedCover?.file.name}
              accept={coverMimeTypes.join(",")}
              aria-label="Вибрати обкладинку"
              aria-describedby="cover-help"
              onChange={(event) => selectCover(event.target.files?.[0])}
            />
          ) : null}
          <p className={styles.hint} id="cover-help">
            {coverUploadsEnabled
              ? "JPG, PNG або WebP до 3 МБ. Файл завантажиться під час збереження чернетки."
              : "Завантаження буде доступне після підключення Cloudinary."}
          </p>
          {coverError && <p className={styles.error} role="alert">{coverError}</p>}
          {selectedCover && (
            <div>
              <FormButton onClick={() => {
                setSelectedCover(null);
                setCoverError("");
                if (coverInput.current) coverInput.current.value = "";
              }}>Скасувати вибір</FormButton>
            </div>
          )}
          {content.cover?.url && !selectedCover && (
            <FormCheckbox name="removeCover" value="yes" checked={removeCover}
              onChange={(event) => setRemoveCover(event.target.checked)}>
              Прибрати обкладинку
            </FormCheckbox>
          )}
          {coverPreview && (
            <label>
              Альтернативний опис обкладинки
              <FormInput name="coverAlt" maxLength={coverAltMaxLength} value={coverAlt}
                onChange={(event) => setCoverAlt(event.target.value)} />
            </label>
          )}
        </section>
        <input name="body" type="hidden" value={body} />
        <RichTextEditor body={content.body} onChange={(value) => setBody(JSON.stringify(value))} />
      </fieldset>
      <PublicationPanel state={state} dirty={dirty} pending={pending} canPublish={canPublish} />
    </form>
  );
}
