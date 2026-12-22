import { resolve } from "node:path";
import { IMAGE_UPLOAD_MAX_BYTES, imageUploadMimeTypes, type ImageUploadMimeType } from "@khatoon/shared";

export type UploadedImageFile = {
  mimetype: string;
  size: number;
  buffer: Uint8Array;
};

export type ImageUploadValidation =
  | { ok: true; mimeType: ImageUploadMimeType; extension: string }
  | { ok: false; error: string };

const imageExtensions: Record<ImageUploadMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function matchesSignature(buffer: Uint8Array, signature: number[], offset = 0): boolean {
  if (buffer.length < offset + signature.length) return false;
  return signature.every((byte, index) => buffer[offset + index] === byte);
}

export function detectImageMimeType(buffer: Uint8Array): ImageUploadMimeType | null {
  if (matchesSignature(buffer, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (matchesSignature(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (matchesSignature(buffer, [0x52, 0x49, 0x46, 0x46]) && matchesSignature(buffer, [0x57, 0x45, 0x42, 0x50], 8)) {
    return "image/webp";
  }
  return null;
}

export function validateImageUpload(input: { mimeType: string; sizeBytes: number; buffer: Uint8Array }): ImageUploadValidation {
  if (input.sizeBytes <= 0 || input.buffer.length === 0) {
    return { ok: false, error: "فایل تصویر خالی است." };
  }
  if (input.sizeBytes > IMAGE_UPLOAD_MAX_BYTES || input.buffer.length > IMAGE_UPLOAD_MAX_BYTES) {
    return { ok: false, error: "حجم تصویر نباید بیشتر از ۲ مگابایت باشد." };
  }
  if (!(imageUploadMimeTypes as readonly string[]).includes(input.mimeType)) {
    return { ok: false, error: "فقط تصویر JPEG، PNG یا WebP مجاز است." };
  }
  const detected = detectImageMimeType(input.buffer);
  if (!detected) {
    return { ok: false, error: "محتوای فایل تصویر معتبر نیست." };
  }
  if (detected !== input.mimeType) {
    return { ok: false, error: "نوع فایل با محتوای تصویر مطابقت ندارد." };
  }
  return { ok: true, mimeType: detected, extension: imageExtensions[detected] };
}

export function resolveUploadDir(env: NodeJS.ProcessEnv = process.env, cwd: string = process.cwd()): string {
  const configured = env.UPLOAD_DIR?.trim();
  return resolve(cwd, configured && configured.length > 0 ? configured : "uploads");
}
