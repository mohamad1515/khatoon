"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";

const profileSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  emailVerifiedAt: z.string().nullable(),
  roles: z.array(z.string()).optional(),
});
const addressSchema = z.object({
  id: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  province: z.string(),
  city: z.string(),
  postalCode: z.string(),
  addressLine: z.string(),
  isDefault: z.boolean(),
});
const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
  subtotalToman: z.number(),
  shippingCostToman: z.number(),
  totalToman: z.number(),
  createdAt: z.string(),
});

const statusLabels: Record<string, string> = {
  pending: "در انتظار تأیید",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};

export default function AccountPage() {
  const [profile, setProfile] = useState<z.infer<typeof profileSchema> | null>(null);
  const [addresses, setAddresses] = useState<z.infer<typeof addressSchema>[]>([]);
  const [orders, setOrders] = useState<z.infer<typeof orderSchema>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationBusy, setVerificationBusy] = useState(false);

  async function requestVerification() {
    setVerificationBusy(true);
    setError("");
    try {
      await apiRequest("/auth/verification/request", "POST", z.object({ success: z.boolean(), verificationToken: z.string().optional() }));
      setVerificationSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "درخواست تأیید ارسال نشد");
    } finally {
      setVerificationBusy(false);
    }
  }

  useEffect(() => {
    Promise.all([
      apiGet("/auth/me", profileSchema),
      apiGet("/me/addresses", z.array(addressSchema)),
      apiGet("/me/orders", z.array(orderSchema)),
    ]).then(([nextProfile, nextAddresses, nextOrders]) => {
      setProfile(nextProfile);
      setAddresses(nextAddresses);
      setOrders(nextOrders);
    }).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : "حساب کاربری قابل دریافت نیست");
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="account-page"><p role="status">در حال دریافت حساب کاربری…</p></main>;

  return (
    <main className="account-page">
      <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
      <span className="eyebrow">پنل کاربری</span>
      <h1>حساب من</h1>
      {error && <p className="form-error" role="alert">{error}</p>}

      {profile && (
        <section className="account-profile">
          <div>
            <span>نام</span>
            <strong>{profile.fullName}</strong>
          </div>
          <div>
            <span>ایمیل</span>
            <strong>{profile.email}</strong>
          </div>
          <div>
            <span>وضعیت ایمیل</span>
            <strong>{profile.emailVerifiedAt ? "تأیید شده" : "تأیید نشده"}</strong>
            {!profile.emailVerifiedAt && (
              <button className="account-verification-button" type="button" disabled={verificationBusy} onClick={requestVerification}>
                {verificationBusy ? "در حال آماده‌سازی…" : verificationSent ? "لینک تأیید آماده شد" : "درخواست تأیید ایمیل"}
              </button>
            )}
          </div>
        </section>
      )}

      {profile && (
        <section className="account-section">
          <div className="account-section-head">
            <h2>علاقه‌مندی‌ها</h2>
            <Link href="/account/wishlist">مشاهده فهرست علاقه‌مندی‌ها</Link>
          </div>
        </section>
      )}

      {profile?.roles?.some((role) => role === "Admin" || role === "Super Admin") && (
        <section className="account-section">
          <div className="admin-row-actions">
            <Link className="primary" href="/admin/catalog">مدیریت کاتالوگ</Link>
            <Link className="admin-secondary" href="/admin/orders">مدیریت سفارش‌ها</Link>
            <Link className="admin-secondary" href="/admin/users">مدیریت کاربران</Link>
            <Link className="admin-secondary" href="/admin/reports">گزارش‌ها</Link>
            <Link className="admin-secondary" href="/admin/coupons">کوپن و تخفیف</Link>
          </div>
        </section>
      )}

      <section className="account-section">
        <div className="account-section-head">
          <h2>آدرس‌های من</h2>
          <Link href="/checkout">ثبت یا انتخاب آدرس</Link>
        </div>
        {addresses.length === 0 ? <p>هنوز آدرس ثبت نشده است.</p> : (
          <div className="account-addresses">
            {addresses.map((address) => (
              <article key={address.id}>
                {address.isDefault && <span className="eyebrow">پیش‌فرض</span>}
                <strong>{address.recipientName}</strong>
                <p>{address.province}، {address.city}</p>
                <p>{address.addressLine}</p>
                <small>{address.postalCode} · {address.phone}</small>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="account-section">
        <h2>سفارش‌های من</h2>
        {orders.length === 0 ? <p>هنوز سفارشی ثبت نکرده‌ای.</p> : (
          <div className="account-orders">
            {orders.map((order) => (
              <article key={order.id}>
                <div>
                  <Link href={`/account/orders/${order.id}`}><strong>{order.orderNumber}</strong></Link>
                  <small>{new Date(order.createdAt).toLocaleDateString("fa-IR")}</small>
                </div>
                <span>{statusLabels[order.status] ?? order.status}</span>
                <b>{order.totalToman.toLocaleString("fa-IR")} تومان</b>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
