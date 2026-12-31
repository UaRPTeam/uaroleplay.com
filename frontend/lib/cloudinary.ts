import { randomUUID } from "node:crypto";
import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse } from "cloudinary";
import type { PostImage } from "./blog-types";
import { coverMaxBytes } from "./cover-upload";

export class CoverUploadError extends Error {}

function credentials() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return cloud_name && api_key && api_secret ? { cloud_name, api_key, api_secret } : null;
}

export function coverUploadConfigured() {
  return credentials() !== null;
}

async function prepareCover(file: File) {
  if (file.size > coverMaxBytes) {
    throw new CoverUploadError("Обкладинка завелика. Виберіть файл розміром до 3 МБ.");
  }

  const { default: sharp } = await import("sharp").catch((error: unknown) => {
    console.error("Could not load the cover image processor", error);
    throw new CoverUploadError("Обробка обкладинок тимчасово недоступна. Спробуйте ще раз пізніше.");
  });

  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24_000_000 });
    const { format, pages } = await image.metadata();
    if (!format || !["jpeg", "png", "webp"].includes(format) || (pages ?? 1) > 1) {
      throw new Error("Unsupported image");
    }

    return await image.rotate().resize({
      width: 1920, height: 1920, fit: "inside", withoutEnlargement: true,
    }).webp({ quality: 85 }).toBuffer();
  } catch {
    throw new CoverUploadError("Виберіть справне зображення JPG, PNG або WebP без анімації.");
  }
}

export async function uploadCover(file: File, alt: string | null, section: "blog" | "catalog") {
  const config = credentials();
  if (!config) throw new CoverUploadError("Хмарне сховище обкладинок ще не підключено.");

  const image = await prepareCover(file);
  const coverFolder = `uarp/${section}/covers`;
  const publicId = `${coverFolder}/${randomUUID()}`;
  cloudinary.config({ ...config, secure: true });

  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        public_id: publicId,
        asset_folder: coverFolder,
        resource_type: "image",
        overwrite: false,
        timeout: 15_000,
      }, (error, uploaded) => {
        if (error || !uploaded) reject(error ?? new Error("Missing upload result"));
        else resolve(uploaded);
      });

      stream.on("error", reject);
      stream.end(image);
    });

    const url = new URL(result.secure_url);
    if (
      url.origin !== "https://res.cloudinary.com" ||
      !url.pathname.startsWith(`/${config.cloud_name}/image/upload/`) ||
      !url.pathname.endsWith(`/${publicId}.webp`) ||
      !Number.isSafeInteger(result.width) || result.width <= 0 ||
      !Number.isSafeInteger(result.height) || result.height <= 0
    ) {
      throw new Error("Invalid Cloudinary upload response");
    }

    const cover: PostImage = {
      url: url.href,
      alt,
      dimensions: { width: result.width, height: result.height },
    };
    return { cover, publicId };
  } catch {
    throw new CoverUploadError("Не вдалося завантажити обкладинку. Спробуйте ще раз.");
  }
}

export async function discardUploadedCover(publicId: string) {
  try {
    const options = { resource_type: "image", timeout: 5_000 } satisfies UploadApiOptions;
    await cloudinary.uploader.destroy(publicId, options);
  } catch {
    console.warn("Could not remove an unused cover from Cloudinary.", publicId);
  }
}
