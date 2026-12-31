"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { FormButton, FormCheckbox, FormFile, FormInput } from "../../components/forms/controls";
import type { CatalogGroup } from "../../lib/catalog-data";
import { coverAltMaxLength, coverMimeTypes } from "../../lib/cover-upload";
import { ageLimits, genres, platforms, recruitmentLabels } from "../catalog/groups";
import { saveGroup } from "./catalog-actions";
import styles from "./admin.module.css";

const selects = [
  { name: "platform", label: "Платформа", options: platforms },
  { name: "ageLimit", label: "Вік", options: ageLimits },
  { name: "recruitment", label: "Статус набору", options: recruitmentLabels },
] as const;

export function CatalogGroupForm({ id, group, coverUploadsEnabled }: {
  id: string;
  group?: CatalogGroup;
  coverUploadsEnabled: boolean;
}) {
  const content = group?.content;
  const [fields, setFields] = useState({
    name: content?.name ?? "",
    description: content?.description ?? "",
    platform: content?.platform ?? "telegram",
    ageLimit: content?.ageLimit ?? "unknown",
    recruitment: content?.recruitment ?? "unknown",
    communityUrl: content?.communityUrl ?? "",
    source: content?.source ?? "",
    coverAlt: content?.cover?.alt ?? "",
  });
  const [selectedGenres, setSelectedGenres] = useState<string[]>(content?.genres ?? []);
  const [visible, setVisible] = useState(group?.visible ?? false);
  const [removeCover, setRemoveCover] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [state, submit, pending] = useActionState(saveGroup.bind(null, id, group?.version ?? null), { error: "" });

  useEffect(() => {
    const element = form.current;
    if (!element || !file) return;

    // Keep the file available after React resets the form on a validation error.
    function retainFile(event: FormDataEvent) {
      if (file) event.formData.set("coverFile", file);
    }

    element.addEventListener("formdata", retainFile);
    return () => element.removeEventListener("formdata", retainFile);
  }, [file]);

  function change(field: keyof typeof fields, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <form ref={form} action={submit} className={styles.editGrid}>
      <fieldset className={styles.fields} disabled={pending}>
        <legend className="sr-only">Дані групи</legend>
        {state.error && <p className={styles.error} role="alert">{state.error}</p>}
        <label className={styles.formField}>
          Назва групи
          <FormInput name="name" value={fields.name} onChange={(event) => change("name", event.target.value)}
            required maxLength={120} />
        </label>
        <label className={styles.formField}>
          Опис
          <textarea name="description" value={fields.description} rows={5}
            onChange={(event) => change("description", event.target.value)} required maxLength={1200} />
        </label>
        <fieldset className={styles.genreOptions}>
          <legend>Жанри</legend>
          {Object.entries(genres).map(([value, label]) => (
            <FormCheckbox key={value} name="genres" value={value} checked={selectedGenres.includes(value)}
              onChange={(event) => {
                const checked = event.target.checked;
                setSelectedGenres((previous) => checked ? [...previous, value] : previous.filter((genre) => genre !== value));
              }}>
              {label}
            </FormCheckbox>
          ))}
        </fieldset>
        <div className={styles.catalogSelects}>
          {selects.map(({ name, label, options }) => (
            <label key={name} className={styles.formField}>
              {label}
              <select name={name} value={fields[name]} onChange={(event) => change(name, event.target.value)}>
                {Object.entries(options).map(([value, option]) => <option key={value} value={value}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
        <label className={styles.formField}>
          Посилання на спільноту
          <FormInput name="communityUrl" type="url" value={fields.communityUrl} required maxLength={2048}
            onChange={(event) => change("communityUrl", event.target.value)} />
        </label>
        <label className={styles.formField}>
          Посилання «Про гру» (необов’язково)
          <FormInput name="source" value={fields.source} placeholder="/post/назва-статті" maxLength={2048}
            onChange={(event) => change("source", event.target.value)} />
        </label>
        <section className={styles.coverField} aria-labelledby="catalog-cover">
          <h2 id="catalog-cover">Обкладинка</h2>
          {content?.cover?.url && !removeCover && (
            <div className={styles.coverPreview}>
              <Image src={content.cover.url} alt={fields.coverAlt} fill sizes="(max-width: 420px) 90vw, 320px" />
            </div>
          )}
          {coverUploadsEnabled ? (
            <>
              <FormFile ref={fileInput} name="coverFile" filename={file?.name} accept={coverMimeTypes.join(",")}
                aria-label="Вибрати обкладинку" aria-describedby="catalog-cover-help"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setRemoveCover(false);
                }} />
              <p id="catalog-cover-help">JPG, PNG або WebP до 3 МБ.</p>
              {file && (
                <div>
                  <FormButton onClick={() => {
                    setFile(null);
                    if (fileInput.current) fileInput.current.value = "";
                  }}>Скасувати вибір</FormButton>
                </div>
              )}
            </>
          ) : <p>Завантаження доступне після підключення Cloudinary.</p>}
          {content?.cover?.url && !file && (
            <FormCheckbox name="removeCover" value="yes" checked={removeCover}
              onChange={(event) => setRemoveCover(event.target.checked)}>
              Прибрати обкладинку
            </FormCheckbox>
          )}
          {(file || (content?.cover?.url && !removeCover)) && (
            <label className={styles.formField}>
              Альтернативний опис обкладинки
              <FormInput name="coverAlt" value={fields.coverAlt} maxLength={coverAltMaxLength}
                onChange={(event) => change("coverAlt", event.target.value)} />
            </label>
          )}
        </section>
      </fieldset>
      <fieldset className={styles.panel} disabled={pending}>
        <legend className="sr-only">Видимість групи</legend>
        <h2>Видимість</h2>
        <FormCheckbox name="visible" value="yes" checked={visible} onChange={(event) => setVisible(event.target.checked)}>
          Показувати в каталозі
        </FormCheckbox>
        <p>Зміни видимої картки з’являться в каталозі одразу після збереження.</p>
        <FormButton type="submit" tone="primary" disabled={pending}>
          {pending ? "Збереження…" : "Зберегти групу"}
        </FormButton>
      </fieldset>
    </form>
  );
}
