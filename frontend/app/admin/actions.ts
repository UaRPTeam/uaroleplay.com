"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { startAdminSession, requireAdmin, endAdminSession } from "../../lib/admin-auth";
import { createDraft, findAdminPost, publishDraft, saveDraft, unpublishPost } from "../../lib/blog-data";
import { emptyContent } from "../../lib/blog-types";
import { parseBody } from "./validate-body";
import { coverAltMaxLength } from "../../lib/cover-upload";
import { CoverUploadError, discardUploadedCover, uploadPostCover } from "../../lib/cloudinary";

export type ActionResult = { error: string };

export async function signIn(_: ActionResult, form: FormData): Promise<ActionResult> {
  const rawEmail = form.get("email");
  const email = z.email().max(254).safeParse(typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : rawEmail);
  const password = form.get("password");
  if (!email.success || typeof password !== "string" || !password || password.length > 512 ||
      !await startAdminSession(email.data, password)) {
    return { error: "Не вдалося увійти. Перевірте адресу й пароль або спробуйте пізніше." };
  }

  redirect("/admin/overview");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin/login");
}

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function refresh(slug: string) {
  revalidatePath("/post");
  revalidatePath(`/post/${slug}`);
}

export async function changePost(
  id: string | null,
  version: number,
  _: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const operation = field(form, "operation");
  if (!["save", "publish", "unpublish"].includes(operation) || (!id && operation !== "save")) {
    return { error: "Невідома дія." };
  }

  const record = id ? await findAdminPost(id) : null;
  const conflict = { error: "Стаття змінилася. Оновіть сторінку й повторіть дію." };
  if (id && (!record || record.version !== version)) return conflict;

  if (operation === "publish" && record) {
    if (!record.draft) return conflict;
    if (!record.draft.title?.trim() || !record.draft.body.some((block) =>
      block._type === "block" ? block.children.some((span) => span.text?.trim()) : Boolean(block.url)
    )) {
      return { error: "Перед публікацією додайте заголовок і текст або зображення." };
    }
    const publishedAt = record.draft.publishedAt ?? new Date().toISOString();
    if (!await publishDraft(record, { ...record.draft, publishedAt })) return conflict;
    refresh(record.slug);
  } else if (operation === "unpublish" && record) {
    if (!await unpublishPost(record)) return conflict;
    refresh(record.slug);
  } else {
    const title = field(form, "title");
    const author = field(form, "author");
    const categoryInput = field(form, "categories");
    const slug = record?.slug ?? field(form, "slug");
    if (!record && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 96)) {
      return { error: "Введіть адресу латиницею, цифрами й дефісами, до 96 символів." };
    }
    if (title.length > 180 || author.length > 100 || categoryInput.length > 300) {
      return { error: "Перевірте довжину заголовка, імені автора й категорій." };
    }

    const previous = record?.draft ?? record?.published ?? emptyContent;
    const newBody = field(form, "body");
    const body = newBody ? parseBody(newBody) : previous.body;
    if (!body) return { error: "Текст завеликий або має непідтримуваний формат." };

    const alt = form.has("coverAlt") ? field(form, "coverAlt") || null : previous.cover?.alt ?? null;
    if ((alt?.length ?? 0) > coverAltMaxLength) {
      return { error: "Скоротіть опис обкладинки до 300 символів." };
    }

    const file = form.get("coverFile");
    let uploadedCover: Awaited<ReturnType<typeof uploadPostCover>> | undefined;
    if (file && typeof file !== "string" && file.size > 0) {
      try {
        uploadedCover = await uploadPostCover(file, alt);
      } catch (error) {
        if (error instanceof CoverUploadError) return { error: error.message };
        throw error;
      }
    }

    const existingCover = previous.cover?.url ? { ...previous.cover, alt } : null;
    const cover = uploadedCover?.cover ?? (form.get("removeCover") === "yes" ? null : existingCover);
    const content = {
      ...previous,
      title: title || null,
      author: author || null,
      authorImage: author === (previous.author ?? "") ? previous.authorImage : null,
      categories: [...new Set(categoryInput.split(",").map((category) => category.trim()).filter(Boolean))],
      cover,
      body,
    };

    if (record) {
      if (!await saveDraft(record, content)) {
        if (uploadedCover) await discardUploadedCover(uploadedCover.publicId);
        return conflict;
      }
    } else {
      const newId = randomUUID();
      try {
        await createDraft(newId, slug, content);
      } catch (error) {
        if (typeof error === "object" && error && "code" in error && error.code === "23505") {
          if (uploadedCover) await discardUploadedCover(uploadedCover.publicId);
          return { error: "Ця адреса вже використовується." };
        }
        throw error;
      }
      redirect(`/admin/posts/${newId}?saved=1`);
    }
  }

  redirect(`/admin/posts/${id}?saved=${operation === "save" ? "1" : operation}`);
}
