const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { IMAGE_UPLOAD_MAX_BYTES } = require("@khatoon/shared");
const { detectImageMimeType, resolveUploadDir, validateImageUpload } = require("../../dist/uploads/upload-rules.js");

const pngBuffer = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("png-payload")]);
const jpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const webpBuffer = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0x10, 0x00, 0x00, 0x00]), Buffer.from("WEBP"), Buffer.from("VP8 ")]);

test("detectImageMimeType recognizes JPEG, PNG, and WebP signatures", () => {
  assert.equal(detectImageMimeType(pngBuffer), "image/png");
  assert.equal(detectImageMimeType(jpegBuffer), "image/jpeg");
  assert.equal(detectImageMimeType(webpBuffer), "image/webp");
  assert.equal(detectImageMimeType(Buffer.from("<svg xmlns=\"http://www.w3.org/2000/svg\"></svg>")), null);
});

test("validateImageUpload accepts matching image files and returns the stored extension", () => {
  assert.deepEqual(validateImageUpload({ mimeType: "image/png", sizeBytes: pngBuffer.length, buffer: pngBuffer }), {
    ok: true,
    mimeType: "image/png",
    extension: "png",
  });
  assert.deepEqual(validateImageUpload({ mimeType: "image/jpeg", sizeBytes: jpegBuffer.length, buffer: jpegBuffer }), {
    ok: true,
    mimeType: "image/jpeg",
    extension: "jpg",
  });
  assert.deepEqual(validateImageUpload({ mimeType: "image/webp", sizeBytes: webpBuffer.length, buffer: webpBuffer }), {
    ok: true,
    mimeType: "image/webp",
    extension: "webp",
  });
});

test("validateImageUpload rejects unsupported MIME types", () => {
  for (const mimeType of ["image/svg+xml", "image/gif", "application/pdf", "text/plain"]) {
    const result = validateImageUpload({ mimeType, sizeBytes: pngBuffer.length, buffer: pngBuffer });
    assert.equal(result.ok, false);
    assert.equal(result.error, "فقط تصویر JPEG، PNG یا WebP مجاز است.");
  }
});

test("validateImageUpload rejects empty files", () => {
  const result = validateImageUpload({ mimeType: "image/png", sizeBytes: 0, buffer: Buffer.alloc(0) });
  assert.deepEqual(result, { ok: false, error: "فایل تصویر خالی است." });
});

test("validateImageUpload rejects files larger than the upload limit", () => {
  const oversized = Buffer.concat([pngBuffer, Buffer.alloc(IMAGE_UPLOAD_MAX_BYTES)]);
  const result = validateImageUpload({ mimeType: "image/png", sizeBytes: oversized.length, buffer: oversized });
  assert.deepEqual(result, { ok: false, error: "حجم تصویر نباید بیشتر از ۲ مگابایت باشد." });
});

test("validateImageUpload rejects a declared MIME type that contradicts the file contents", () => {
  const result = validateImageUpload({ mimeType: "image/png", sizeBytes: jpegBuffer.length, buffer: jpegBuffer });
  assert.deepEqual(result, { ok: false, error: "نوع فایل با محتوای تصویر مطابقت ندارد." });
});

test("validateImageUpload rejects spoofed files without an image signature", () => {
  const spoofed = Buffer.from("this is not really a png");
  const result = validateImageUpload({ mimeType: "image/png", sizeBytes: spoofed.length, buffer: spoofed });
  assert.deepEqual(result, { ok: false, error: "محتوای فایل تصویر معتبر نیست." });
});

test("resolveUploadDir prefers UPLOAD_DIR and falls back to the uploads folder", () => {
  assert.equal(resolveUploadDir({ UPLOAD_DIR: "static-media" }, "/srv/app"), resolve("/srv/app", "static-media"));
  assert.equal(resolveUploadDir({}, "/srv/app"), resolve("/srv/app", "uploads"));
  assert.equal(resolveUploadDir({ UPLOAD_DIR: "   " }, "/srv/app"), resolve("/srv/app", "uploads"));
});
