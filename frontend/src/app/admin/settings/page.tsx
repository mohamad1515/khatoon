"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { storeSettingsSchema, type StoreSettings } from "@khatoon/shared";
import { apiGet, apiRequest } from "@/lib/api";

type SettingsForm = {
  storeName: string;
  tagline: string;
  shippingCostToman: string;
  freeShippingThresholdToman: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  instagramUrl: string;
  telegramUrl: string;
  whatsappUrl: string;
  aboutText: string;
  termsText: string;
  isStoreEnabled: boolean;
  maintenanceMessage: string;
  announcementText: string;
  announcementBackgroundColor: string;
  isAnnouncementEnabled: boolean;
};

const DEFAULT_ANNOUNCEMENT_TEXT =
  "ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران\nپشتیبانی از ۷ صبح تا ۱۰ شب";
const DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR = "#263d32";

const emptyForm: SettingsForm = {
  storeName: "خاتون",
  tagline: "",
  shippingCostToman: "0",
  freeShippingThresholdToman: "",
  contactPhone: "",
  contactEmail: "",
  address: "",
  instagramUrl: "",
  telegramUrl: "",
  whatsappUrl: "",
  aboutText: "",
  termsText: "",
  isStoreEnabled: true,
  maintenanceMessage: "",
  announcementText: DEFAULT_ANNOUNCEMENT_TEXT,
  announcementBackgroundColor: DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR,
  isAnnouncementEnabled: true,
};

function toForm(settings: StoreSettings): SettingsForm {
  return {
    storeName: settings.storeName,
    tagline: settings.tagline ?? "",
    shippingCostToman: String(settings.shippingCostToman),
    freeShippingThresholdToman: settings.freeShippingThresholdToman === null ? "" : String(settings.freeShippingThresholdToman),
    contactPhone: settings.contactPhone ?? "",
    contactEmail: settings.contactEmail ?? "",
    address: settings.address ?? "",
    instagramUrl: settings.instagramUrl ?? "",
    telegramUrl: settings.telegramUrl ?? "",
    whatsappUrl: settings.whatsappUrl ?? "",
    aboutText: settings.aboutText ?? "",
    termsText: settings.termsText ?? "",
    isStoreEnabled: settings.isStoreEnabled,
    maintenanceMessage: settings.maintenanceMessage ?? "",
    announcementText: settings.announcementText,
    announcementBackgroundColor: /^#[0-9a-f]{6}$/i.test(settings.announcementBackgroundColor)
      ? settings.announcementBackgroundColor.toLowerCase()
      : DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR,
    isAnnouncementEnabled: settings.isAnnouncementEnabled,
  };
}

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت تنظیمات فروشگاه ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای دیدن تنظیمات باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ تنظیمات فروشگاه را ندارد.";
  return cause.message;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    apiGet("/admin/settings", storeSettingsSchema)
      .then((settings) => {
        if (active) setForm(toForm(settings));
      })
      .catch((cause: unknown) => {
        if (active) setError(getLoadError(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof SettingsForm>(field: K, value: SettingsForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const shippingCost = Number(form.shippingCostToman || 0);
    const threshold = form.freeShippingThresholdToman.trim() === "" ? null : Number(form.freeShippingThresholdToman);
    if (!Number.isFinite(shippingCost) || shippingCost < 0) {
      setError("هزینهٔ ارسال باید عدد صحیح نامنفی باشد.");
      return;
    }
    if (threshold !== null && (!Number.isFinite(threshold) || threshold < 0)) {
      setError("آستانهٔ ارسال رایگان باید عدد صحیح نامنفی باشد.");
      return;
    }
    const announcementText = form.announcementText.trim();
    if (!announcementText) {
      setError("متن نوار اطلاع‌رسانی نمی‌تواند خالی باشد.");
      return;
    }
    const announcementBackgroundColor = form.announcementBackgroundColor.trim();
    if (!/^#[0-9a-f]{6}$/i.test(announcementBackgroundColor)) {
      setError("رنگ پس‌زمینهٔ نوار اطلاع‌رسانی باید کد شش‌رقمی مانند #263d32 باشد.");
      return;
    }
    setSaving(true);
    try {
      const saved = await apiRequest("/admin/settings", "PATCH", storeSettingsSchema, {
        storeName: form.storeName.trim(),
        tagline: optionalText(form.tagline),
        shippingCostToman: Math.round(shippingCost),
        freeShippingThresholdToman: threshold === null ? null : Math.round(threshold),
        contactPhone: optionalText(form.contactPhone),
        contactEmail: optionalText(form.contactEmail),
        address: optionalText(form.address),
        instagramUrl: optionalText(form.instagramUrl),
        telegramUrl: optionalText(form.telegramUrl),
        whatsappUrl: optionalText(form.whatsappUrl),
        aboutText: optionalText(form.aboutText),
        termsText: optionalText(form.termsText),
        isStoreEnabled: form.isStoreEnabled,
        maintenanceMessage: optionalText(form.maintenanceMessage),
        announcementText,
        announcementBackgroundColor,
        isAnnouncementEnabled: form.isAnnouncementEnabled,
      });
      setForm(toForm(saved));
      setNotice("تنظیمات فروشگاه ذخیره شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ذخیرهٔ تنظیمات فروشگاه ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/admin">← بازگشت به داشبورد</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>تنظیمات فروشگاه</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      {loading ? (
        <p role="status">در حال دریافت تنظیمات…</p>
      ) : (
        <section className="admin-panel">
          <form className="admin-product-form" onSubmit={saveSettings}>
            <label>
              نام فروشگاه
              <input value={form.storeName} onChange={(event) => updateField("storeName", event.target.value)} required minLength={1} maxLength={120} />
            </label>
            <label>
              شعار فروشگاه
              <input value={form.tagline} onChange={(event) => updateField("tagline", event.target.value)} maxLength={200} placeholder="طعم خوبِ خانه، برای هر روز" />
            </label>
            <label>
              تلفن تماس
              <input value={form.contactPhone} onChange={(event) => updateField("contactPhone", event.target.value)} maxLength={32} inputMode="tel" />
            </label>
            <label>
              ایمیل تماس
              <input value={form.contactEmail} onChange={(event) => updateField("contactEmail", event.target.value)} type="email" maxLength={320} />
            </label>
            <label className="admin-field-wide">
              نشانی
              <input value={form.address} onChange={(event) => updateField("address", event.target.value)} maxLength={500} />
            </label>
            <label>
              هزینهٔ ارسال (تومان)
              <input value={form.shippingCostToman} onChange={(event) => updateField("shippingCostToman", event.target.value)} type="number" min={0} step={1} />
            </label>
            <label>
              آستانهٔ ارسال رایگان (تومان)
              <input value={form.freeShippingThresholdToman} onChange={(event) => updateField("freeShippingThresholdToman", event.target.value)} type="number" min={0} step={1} placeholder="بدون ارسال رایگان" />
            </label>
            <label>
              اینستاگرام (نشانی کامل)
              <input value={form.instagramUrl} onChange={(event) => updateField("instagramUrl", event.target.value)} type="url" maxLength={300} placeholder="https://instagram.com/khatoon" />
            </label>
            <label>
              تلگرام (نشانی کامل)
              <input value={form.telegramUrl} onChange={(event) => updateField("telegramUrl", event.target.value)} type="url" maxLength={300} placeholder="https://t.me/khatoon" />
            </label>
            <label>
              واتساپ (نشانی کامل)
              <input value={form.whatsappUrl} onChange={(event) => updateField("whatsappUrl", event.target.value)} type="url" maxLength={300} placeholder="https://wa.me/98912…" />
            </label>
            <label className="admin-publish-toggle admin-field-wide">
              <input type="checkbox" checked={form.isStoreEnabled} onChange={(event) => updateField("isStoreEnabled", event.target.checked)} />
              فروشگاه فعال است
            </label>
            <label className="admin-field-wide">
              پیام حالت تعمیر
              <input value={form.maintenanceMessage} onChange={(event) => updateField("maintenanceMessage", event.target.value)} maxLength={500} placeholder="این پیام هنگام غیرفعال بودن فروشگاه نمایش داده می‌شود" />
            </label>
            <label className="admin-field-wide">
              متن نوار اطلاع‌رسانی بالای سایت (هر خط یک پیام)
              <textarea value={form.announcementText} onChange={(event) => updateField("announcementText", event.target.value)} rows={3} maxLength={500} placeholder={DEFAULT_ANNOUNCEMENT_TEXT} />
            </label>
            <label>
              رنگ پس‌زمینهٔ نوار اطلاع‌رسانی
              <input type="color" value={form.announcementBackgroundColor} onChange={(event) => updateField("announcementBackgroundColor", event.target.value)} />
            </label>
            <label className="admin-publish-toggle admin-field-wide">
              <input type="checkbox" checked={form.isAnnouncementEnabled} onChange={(event) => updateField("isAnnouncementEnabled", event.target.checked)} />
              نوار اطلاع‌رسانی بالای سایت فعال است
            </label>
            <label className="admin-field-wide">
              متن «دربارهٔ ما»
              <textarea value={form.aboutText} onChange={(event) => updateField("aboutText", event.target.value)} rows={4} />
            </label>
            <label className="admin-field-wide">
              متن «قوانین و مقررات»
              <textarea value={form.termsText} onChange={(event) => updateField("termsText", event.target.value)} rows={4} />
            </label>
            <div className="admin-form-actions admin-field-wide">
              <button className="primary" type="submit" disabled={saving}>{saving ? "در حال ذخیره…" : "ذخیرهٔ تنظیمات"}</button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
