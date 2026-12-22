"use client";

import { useState, type ChangeEvent } from "react";
import { IMAGE_UPLOAD_MAX_BYTES, imageUploadMimeTypes, imageUploadResponseSchema } from "@khatoon/shared";
import { apiUpload } from "@/lib/api";

type ImageUploadFieldProps = {
  value: string;
  onChange: (url: string) => void;
  onClear?: () => void;
  id?: string;
  label?: string;
};

const maxMegabytes = Math.round(IMAGE_UPLOAD_MAX_BYTES / (1024 * 1024));

export function ImageUploadField({ value, onChange, onClear, id = "image-upload", label = "بارگذاری تصویر" }: ImageUploadFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setNotice("");
    if (!(imageUploadMimeTypes as readonly string[]).includes(file.type)) {
      setError("فقط تصویر JPEG، PNG یا WebP مجاز است.");
      return;
    }
    if (file.size === 0) {
      setError("فایل تصویر خالی است.");
      return;
    }
    if (file.size > IMAGE_UPLOAD_MAX_BYTES) {
      setError(`حجم تصویر نباید بیشتر از ${maxMegabytes} مگابایت باشد.`);
      return;
    }
    setBusy(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const uploaded = await apiUpload("/admin/uploads/image", imageUploadResponseSchema, data);
      onChange(uploaded.url);
      setNotice("تصویر بارگذاری شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "بارگذاری تصویر ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-upload-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="file"
        accept={imageUploadMimeTypes.join(",")}
        onChange={(event) => void uploadFile(event)}
        disabled={busy}
        aria-describedby={`${id}-hint`}
      />
      <small id={`${id}-hint`} className="field-hint">فقط JPEG، PNG یا WebP؛ حداکثر {maxMegabytes} مگابایت</small>
      {busy && <p className="field-hint" role="status">در حال بارگذاری تصویر…</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {value && (
        <>
          <span className="admin-upload-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="پیش‌نمایش تصویر" />
          </span>
          {onClear && (
            <div className="admin-upload-actions">
              <button
                type="button"
                className="admin-secondary"
                disabled={busy}
                onClick={() => {
                  setError("");
                  setNotice("تصویر از فرم پاک شد؛ برای اعمال، تغییرات را ذخیره کنید.");
                  onClear();
                }}
              >
                حذف تصویر
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
