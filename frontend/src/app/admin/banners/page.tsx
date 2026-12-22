"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { campaignBannerSchema, campaignBannersSchema, type CampaignBanner } from "@khatoon/shared";
import { apiGet, apiRequest } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/image-upload-field";

const placementLabels: Record<CampaignBanner["placement"], string> = {
  "home-strip": "نوار صفحهٔ اصلی",
  "home-campaign": "کمپین صفحهٔ اصلی",
};

type BannerForm = {
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  linkLabel: string;
  placement: CampaignBanner["placement"];
  tone: string;
  sortOrder: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
};

const emptyForm: BannerForm = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  linkLabel: "",
  placement: "home-strip",
  tone: "",
  sortOrder: "0",
  startsAt: "",
  endsAt: "",
  isActive: true,
};

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" });

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function toForm(banner: CampaignBanner): BannerForm {
  return {
    title: banner.title,
    subtitle: banner.subtitle ?? "",
    imageUrl: banner.imageUrl ?? "",
    linkUrl: banner.linkUrl ?? "",
    linkLabel: banner.linkLabel ?? "",
    placement: banner.placement,
    tone: banner.tone ?? "",
    sortOrder: String(banner.sortOrder),
    startsAt: toLocalInput(banner.startsAt),
    endsAt: toLocalInput(banner.endsAt),
    isActive: banner.isActive,
  };
}

function formatWindow(banner: CampaignBanner): string {
  if (!banner.startsAt && !banner.endsAt) return "بدون محدودیت";
  const start = banner.startsAt ? dateTimeFormatter.format(new Date(banner.startsAt)) : "از ابتدا";
  const end = banner.endsAt ? dateTimeFormatter.format(new Date(banner.endsAt)) : "بدون پایان";
  return `${start} تا ${end}`;
}

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت بنرها ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای دیدن بنرها باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ بنرهای کمپین را ندارد.";
  return cause.message;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<CampaignBanner[]>([]);
  const [form, setForm] = useState<BannerForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadBanners() {
    setLoading(true);
    try {
      setBanners(await apiGet("/admin/banners", campaignBannersSchema));
    } catch (cause) {
      setError(getLoadError(cause));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiGet("/admin/banners", campaignBannersSchema)
      .then(setBanners)
      .catch((cause: unknown) => setError(getLoadError(cause)))
      .finally(() => setLoading(false));
  }, []);

  function updateField<K extends keyof BannerForm>(field: K, value: BannerForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startEdit(banner: CampaignBanner) {
    setEditingId(banner.id);
    setForm(toForm(banner));
    setError("");
    setNotice("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submitBanner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const sortOrder = Number(form.sortOrder || 0);
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        subtitle: optionalText(form.subtitle),
        imageUrl: optionalText(form.imageUrl),
        linkUrl: optionalText(form.linkUrl),
        linkLabel: optionalText(form.linkLabel),
        placement: form.placement,
        tone: optionalText(form.tone),
        sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
        isActive: form.isActive,
        startsAt: fromLocalInput(form.startsAt),
        endsAt: fromLocalInput(form.endsAt),
      };
      const saved = editingId
        ? await apiRequest(`/admin/banners/${encodeURIComponent(editingId)}`, "PATCH", campaignBannerSchema, payload)
        : await apiRequest("/admin/banners", "POST", campaignBannerSchema, payload);
      const wasEditing = editingId !== null;
      setEditingId(null);
      setForm(emptyForm);
      setNotice(wasEditing ? `بنر «${saved.title}» به‌روزرسانی شد.` : `بنر «${saved.title}» ثبت شد.`);
      await loadBanners();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیرهٔ بنر ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(banner: CampaignBanner) {
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/admin/banners/${encodeURIComponent(banner.id)}`, "PATCH", campaignBannerSchema, { isActive: !banner.isActive });
      setNotice(banner.isActive ? "بنر غیرفعال شد." : "بنر فعال شد.");
      await loadBanners();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "به‌روزرسانی وضعیت بنر ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  async function removeBanner(banner: CampaignBanner) {
    if (!window.confirm(`بنر «${banner.title}» حذف شود؟`)) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/admin/banners/${encodeURIComponent(banner.id)}`, "DELETE", campaignBannerSchema);
      if (editingId === banner.id) cancelEdit();
      setNotice("بنر حذف شد.");
      await loadBanners();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف بنر ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/admin">← بازگشت به داشبورد</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>بنرهای کمپین</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel">
        <h2>{editingId ? "ویرایش بنر" : "افزودن بنر"}</h2>
        <form className="admin-product-form" onSubmit={submitBanner}>
          <label>
            عنوان
            <input value={form.title} onChange={(event) => updateField("title", event.target.value)} required minLength={3} maxLength={160} />
          </label>
          <label>
            جایگاه
            <select value={form.placement} onChange={(event) => updateField("placement", event.target.value as BannerForm["placement"])}>
              <option value="home-strip">نوار صفحهٔ اصلی</option>
              <option value="home-campaign">کمپین صفحهٔ اصلی</option>
            </select>
          </label>
          <label>
            ترتیب نمایش
            <input value={form.sortOrder} onChange={(event) => updateField("sortOrder", event.target.value)} type="number" min={0} step={1} />
          </label>
          <label className="admin-field-wide">
            زیرعنوان
            <input value={form.subtitle} onChange={(event) => updateField("subtitle", event.target.value)} maxLength={400} />
          </label>
          <label>
            نشانی پیوند
            <input value={form.linkUrl} onChange={(event) => updateField("linkUrl", event.target.value)} maxLength={500} placeholder="/products یا https://…" />
          </label>
          <label>
            متن دکمه
            <input value={form.linkLabel} onChange={(event) => updateField("linkLabel", event.target.value)} maxLength={80} placeholder="مشاهده" />
          </label>
          <label>
            رنگ (اختیاری)
            <input value={form.tone} onChange={(event) => updateField("tone", event.target.value)} maxLength={7} placeholder="#405b43" />
          </label>
          <div className="admin-image-field admin-field-wide">
            <label>
              نشانی تصویر
              <input value={form.imageUrl} onChange={(event) => updateField("imageUrl", event.target.value)} type="url" maxLength={500} placeholder="https://…" />
            </label>
            <ImageUploadField id="banner-image-upload" value={form.imageUrl} onChange={(url) => updateField("imageUrl", url)} onClear={() => updateField("imageUrl", "")} />
          </div>
          <label>
            شروع نمایش
            <input value={form.startsAt} onChange={(event) => updateField("startsAt", event.target.value)} type="datetime-local" />
          </label>
          <label>
            پایان نمایش
            <input value={form.endsAt} onChange={(event) => updateField("endsAt", event.target.value)} type="datetime-local" />
          </label>
          <label className="admin-publish-toggle admin-field-wide">
            <input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} />
            بنر فعال است
          </label>
          <div className="admin-form-actions admin-field-wide">
            <button className="primary" type="submit" disabled={saving}>{saving ? "در حال ذخیره…" : editingId ? "ذخیرهٔ تغییرات" : "ثبت بنر"}</button>
            {editingId && <button className="admin-secondary" type="button" disabled={saving} onClick={cancelEdit}>انصراف</button>}
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <h2>بنرهای ثبت‌شده</h2>
        {loading ? <p role="status">در حال دریافت بنرها…</p> : banners.length === 0 ? <p>هنوز بنری ثبت نشده است.</p> : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead><tr><th>عنوان</th><th>جایگاه</th><th>ترتیب</th><th>بازهٔ نمایش</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>
                {banners.map((banner) => (
                  <tr key={banner.id}>
                    <td><strong>{banner.title}</strong>{banner.subtitle && <small>{banner.subtitle}</small>}</td>
                    <td>{placementLabels[banner.placement] ?? banner.placement}</td>
                    <td>{banner.sortOrder.toLocaleString("fa-IR")}</td>
                    <td>{formatWindow(banner)}</td>
                    <td>{banner.isActive ? "فعال" : "غیرفعال"}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-secondary" type="button" disabled={saving} onClick={() => startEdit(banner)}>ویرایش</button>
                        <button className="admin-secondary" type="button" disabled={saving} onClick={() => void toggleActive(banner)}>{banner.isActive ? "غیرفعال کردن" : "فعال کردن"}</button>
                        <button className="admin-secondary" type="button" disabled={saving} onClick={() => void removeBanner(banner)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
