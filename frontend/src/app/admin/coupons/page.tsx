"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { PageState } from "@/components/page-state";

const couponSchema = z.object({
  id: z.string(),
  code: z.string(),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.number(),
  minimumSubtotalToman: z.number(),
  maximumDiscountToman: z.number().nullable(),
  usageLimit: z.number().nullable(),
  usedCount: z.number(),
  startsAt: z.string().nullable(),
  expiresAt: z.string().nullable(),
  isActive: z.boolean(),
});
type Coupon = z.infer<typeof couponSchema>;

function fetchCoupons() {
  return apiGet("/admin/coupons", z.array(couponSchema));
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  async function loadCoupons() {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    setAccessDenied(false);
    try {
      setCoupons(await fetchCoupons());
      setError("");
      setLoadFailed(false);
      setAccessDenied(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "دریافت کوپن‌ها ناموفق بود.";
      setError(message.includes("(401)")
        ? "برای مدیریت کوپن‌ها باید وارد حساب مدیر شوید."
        : message.includes("(403)")
          ? "حساب شما مجوز مدیریت کوپن‌ها را ندارد."
          : message);
      setLoadFailed(true);
      setAccessDenied(message.includes("(401)") || message.includes("(403)"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchCoupons().then((result) => {
      if (active) setCoupons(result);
    }).catch((cause: unknown) => {
      if (!active) return;
      const message = cause instanceof Error ? cause.message : "دریافت کوپن‌ها ناموفق بود.";
      setError(message.includes("(401)")
        ? "برای مدیریت کوپن‌ها باید وارد حساب مدیر شوید."
        : message.includes("(403)")
          ? "حساب شما مجوز مدیریت کوپن‌ها را ندارد."
          : message);
      setLoadFailed(true);
      setAccessDenied(message.includes("(401)") || message.includes("(403)"));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>کوپن و تخفیف</h1>
        <PageState kind="error" title="دسترسی به کوپن‌ها ممکن نیست" description={error}>
          <Link className="admin-secondary" href="/login">ورود به حساب مدیر</Link>
        </PageState>
      </main>
    );
  }

  async function createCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSaving(true);
    setError("");
    setNotice("");
    const form = new FormData(formElement);
    try {
      await apiRequest("/admin/coupons", "POST", couponSchema, {
        code: form.get("code"),
        discountType: form.get("discountType"),
        discountValue: Number(form.get("discountValue")),
        minimumSubtotalToman: Number(form.get("minimumSubtotalToman") || 0),
        maximumDiscountToman: form.get("maximumDiscountToman") ? Number(form.get("maximumDiscountToman")) : null,
        usageLimit: form.get("usageLimit") ? Number(form.get("usageLimit")) : null,
        isActive: true,
      });
      formElement.reset();
      setNotice("کد تخفیف ثبت شد.");
      setLoading(true);
      await loadCoupons();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ثبت کد تخفیف ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleCoupon(coupon: Coupon) {
    setSaving(true);
    setError("");
    try {
      await apiRequest(
        `/admin/coupons/${encodeURIComponent(coupon.id)}`,
        "PATCH",
        couponSchema,
        { isActive: !coupon.isActive },
      );
      setNotice(coupon.isActive ? "کد تخفیف غیرفعال شد." : "کد تخفیف فعال شد.");
      setLoading(true);
      await loadCoupons();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "به‌روزرسانی کد تخفیف ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>کوپن و تخفیف</h1>
      {error && !loadFailed && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel" id="coupon-form">
        <form className="admin-product-form" onSubmit={createCoupon}>
          <label>
            کد کوپن
            <input name="code" required minLength={3} maxLength={40} placeholder="KHATOON10" />
          </label>
          <label>
            نوع تخفیف
            <select name="discountType" defaultValue="percent">
              <option value="percent">درصدی</option>
              <option value="fixed">مبلغ ثابت (تومان)</option>
            </select>
          </label>
          <label>
            مقدار تخفیف
            <input name="discountValue" type="number" min={1} max={1000000} required />
          </label>
          <label>
            حداقل جمع خرید
            <input name="minimumSubtotalToman" type="number" min={0} defaultValue={0} />
          </label>
          <label>
            سقف تخفیف
            <input name="maximumDiscountToman" type="number" min={1} />
          </label>
          <label>
            سقف تعداد استفاده
            <input name="usageLimit" type="number" min={1} />
          </label>
          <div className="admin-form-actions admin-field-wide">
            <button className="primary" type="submit" disabled={saving}>{saving ? "در حال ثبت…" : "ثبت کد تخفیف"}</button>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <h2>کدهای ثبت‌شده</h2>
        {loading ? <PageState kind="loading" title="در حال دریافت کدهای تخفیف" /> : loadFailed ? (
          <PageState kind="error" title="فهرست کوپن‌ها در دسترس نیست" description={error}>
            <button className="primary" type="button" onClick={() => { setLoading(true); void loadCoupons(); }}>تلاش دوباره</button>
          </PageState>
        ) : coupons.length === 0 ? (
          <PageState kind="empty" title="هنوز کد تخفیفی ثبت نشده" description="برای ساخت اولین کد، فرم بالای صفحه را تکمیل کن.">
            <a className="admin-secondary" href="#coupon-form">ساخت کد تخفیف</a>
          </PageState>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead><tr><th>کد</th><th>تخفیف</th><th>حداقل خرید</th><th>استفاده</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td><strong>{coupon.code}</strong></td>
                    <td>{coupon.discountType === "percent" ? `${coupon.discountValue.toLocaleString("fa-IR")}٪` : `${coupon.discountValue.toLocaleString("fa-IR")} تومان`}</td>
                    <td>{coupon.minimumSubtotalToman.toLocaleString("fa-IR")} تومان</td>
                    <td>{coupon.usedCount.toLocaleString("fa-IR")}{coupon.usageLimit ? ` / ${coupon.usageLimit.toLocaleString("fa-IR")}` : ""}</td>
                    <td>{coupon.isActive ? "فعال" : "غیرفعال"}</td>
                    <td>
                      <button className="admin-secondary" type="button" aria-busy={saving} disabled={saving} onClick={() => void toggleCoupon(coupon)}>
                        {saving ? "در حال به‌روزرسانی…" : coupon.isActive ? "غیرفعال کردن" : "فعال کردن"}
                      </button>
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
