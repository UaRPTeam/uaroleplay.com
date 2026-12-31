"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../lib/admin-auth";
import { findCatalogGroup, saveCatalogGroup } from "../../lib/catalog-data";
import { CoverUploadError, discardUploadedCover, uploadCover } from "../../lib/cloudinary";
import { coverAltMaxLength } from "../../lib/cover-upload";
import { ageLimits, genres, platforms, recruitmentLabels } from "../catalog/groups";
import type { ActionResult } from "./actions";

const webUrl = z.string().trim().max(2048).regex(/^https?:\/\//i).pipe(z.url({ protocol: /^https?$/ }));

const groupFields = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1200),
  genres: z.array(z.enum(Object.keys(genres) as (keyof typeof genres)[])).min(1).max(Object.keys(genres).length),
  platform: z.enum(Object.keys(platforms) as (keyof typeof platforms)[]),
  ageLimit: z.enum(Object.keys(ageLimits) as (keyof typeof ageLimits)[]),
  recruitment: z.enum(Object.keys(recruitmentLabels) as (keyof typeof recruitmentLabels)[]),
  communityUrl: webUrl,
  source: z.union([z.literal(""), z.string().max(2048).regex(/^\/post\/[^/\s?#\\]+$/u), webUrl]),
  coverAlt: z.string().trim().max(coverAltMaxLength),
});

const fieldErrors: Record<keyof z.input<typeof groupFields>, string> = {
  name: "Введіть назву групи до 120 символів.",
  description: "Введіть опис групи до 1200 символів.",
  genres: "Оберіть принаймні один жанр зі списку.",
  platform: "Оберіть платформу зі списку.",
  ageLimit: "Оберіть вікове обмеження зі списку.",
  recruitment: "Оберіть статус набору зі списку.",
  communityUrl: "Введіть повну адресу спільноти з https:// або http://.",
  source: "Введіть адресу статті /post/… або повне посилання з https:// чи http://.",
  coverAlt: "Скоротіть опис обкладинки до 300 символів.",
};

export async function saveGroup(id: string, version: number | null, _: ActionResult, data: FormData): Promise<ActionResult> {
  const admin = await requireAdmin("manageCatalog");
  if (!z.uuid().safeParse(id).success) return { error: "Групу не знайдено." };

  const conflict = { error: "Запис змінився. Поверніться до списку груп і відкрийте його знову." };
  const current = version === null ? null : await findCatalogGroup(id);
  if (version !== null && current?.version !== version) return conflict;

  const parsed = groupFields.safeParse({
    name: data.get("name"),
    description: data.get("description"),
    genres: data.getAll("genres"),
    platform: data.get("platform"),
    ageLimit: data.get("ageLimit"),
    recruitment: data.get("recruitment"),
    communityUrl: data.get("communityUrl"),
    source: data.get("source"),
    coverAlt: data.get("coverAlt") ?? current?.content.cover?.alt ?? "",
  });
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] as keyof typeof fieldErrors | undefined;
    return { error: field ? fieldErrors[field] : "Перевірте поля групи." };
  }

  const { source, coverAlt, genres: selectedGenres, ...details } = parsed.data;
  const alt = coverAlt || null;
  const existingCover = current?.content.cover;
  let cover = existingCover && data.get("removeCover") !== "yes" ? { ...existingCover, alt } : null;
  const file = data.get("coverFile");
  let uploaded: Awaited<ReturnType<typeof uploadCover>> | undefined;
  if (file instanceof File && file.size > 0) {
    try {
      uploaded = await uploadCover(file, alt, "catalog");
      cover = uploaded.cover;
    } catch (error) {
      if (error instanceof CoverUploadError) return { error: error.message };
      throw error;
    }
  }

  const visible = data.get("visible") === "yes";
  const content = {
    ...details,
    genres: [...new Set(selectedGenres)],
    source: source || null,
    cover,
    credit: current ? current.content.credit : { role: admin.role, name: admin.display_name },
  };
  if (!await saveCatalogGroup(id, version, content, visible)) {
    if (uploaded) await discardUploadedCover(uploaded.publicId);
    return conflict;
  }

  revalidatePath("/catalog");
  redirect(`/admin/catalog/${id}?saved=1`);
}
