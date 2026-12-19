"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { addressSchema, type Address } from "@/lib/schemas";
import { orderStatusLabels, orderStatusTone, toman } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/icons";
import { showToast } from "@/components/toast";

const profileSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  emailVerifiedAt: z.string().nullable(),
  roles: z.array(z.string()).optional(),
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

export default function AccountPage() {
  const [profile, setProfile] = useState<z.infer<typeof profileSchema> | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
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
      showToast("لینک تأیید ایمیل آماده شد.");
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

  if (loading) {
    return (
      <div role="status" aria-busy="true" aria-label="در حال دریافت حساب کاربری" style={{ display: "grid", gap: 16 }}>
        <span className="skeleton skeleton--title" />
        <span className="skeleton" style={{ height: 120, borderRadius: 20 }} />
        <span className="skeleton" style={{ height: 200, borderRadius: 20 }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState icon="user" title="وارد حسابت نشده‌ای" text={error || "برای دیدن حساب کاربری وارد شو."} actionHref="/login?next=/account" actionLabel="ورود به حساب">
        <Link className="link-arrow" href="/register">حساب نداری؟ ثبت‌نام</Link>
      </EmptyState>
    );
  }

  const isAdmin = profile.roles?.some((role) => role === "Admin" || role === "Super Admin");

  return (
    <div className="stack-lg">
      <header>
        <span className="eyebrow">پنل کاربری</span>
        <h1>حساب من</h1>
      </header>
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="card profile-card" aria-label="مشخصات">
        <span className="avatar" aria-hidden="true">{profile.fullName.trim().charAt(0) || "؟"}</span>
        <dl className="profile-fields">
          <div><dt>نام</dt><dd>{profile.fullName}</dd></div>
          <div><dt>ایمیل</dt><dd className="ltr">{profile.email}</dd></div>
          <div>
            <dt>وضعیت ایمیل</dt>
            <dd>
              <span className={`badge ${profile.emailVerifiedAt ? "badge--success" : "badge--gold"}`}>{profile.emailVerifiedAt ? "تأیید شده" : "تأیید نشده"}</span>
              {!profile.emailVerifiedAt && (
                <button className="btn btn--secondary btn--sm" type="button" disabled={verificationBusy} onClick={requestVerification}>
                  {verificationBusy ? "در حال آماده‌سازی…" : verificationSent ? "لینک تأیید آماده شد" : "درخواست تأیید ایمیل"}
                </button>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {isAdmin && (
        <section className="card" aria-labelledby="admin-title">
          <h2 id="admin-title" className="card-title">مدیریت فروشگاه</h2>
          <div className="admin-row-actions">
            <Link className="btn btn--sm" href="/admin">داشبورد مدیریت</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/catalog">مدیریت کاتالوگ</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/orders">مدیریت سفارش‌ها</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/users">مدیریت کاربران</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/reports">گزارش‌ها</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/coupons">کوپن و تخفیف</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/reviews">مدیریت نظرات</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/questions">مدیریت پرسش‌ها</Link>
            <Link className="btn btn--secondary btn--sm" href="/admin/audit-logs">گزارش تغییرات</Link>
          </div>
        </section>
      )}

      <section aria-labelledby="orders-title">
        <div className="section-head"><h2 id="orders-title">سفارش‌های من</h2></div>
        {orders.length === 0 ? (
          <EmptyState icon="package" title="هنوز سفارشی ثبت نکرده‌ای" text="اولین سفارشت را با انتخاب چند محصول شروع کن." actionHref="/products" actionLabel="دیدن محصولات" />
        ) : (
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.id}>
                <Link className="order-row" href={`/account/orders/${order.id}`}>
                  <span><strong>{order.orderNumber}</strong><small className="muted">{new Date(order.createdAt).toLocaleDateString("fa-IR")}</small></span>
                  <span className={`badge badge--${orderStatusTone(order.status) === "neutral" ? "plain" : orderStatusTone(order.status)}`}>{orderStatusLabels[order.status] ?? order.status}</span>
                  <b className="num">{toman(order.totalToman)}</b>
                  <Icon name="chevron-left" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="addr-title">
        <div className="section-head">
          <h2 id="addr-title">آدرس‌های من</h2>
          <Link className="link-arrow" href="/checkout">ثبت یا انتخاب آدرس <Icon name="arrow-left" size={16} /></Link>
        </div>
        {addresses.length === 0 ? <p className="muted">هنوز آدرس ثبت نشده است.</p> : (
          <div className="address-grid">
            {addresses.map((address) => (
              <article className="card" key={address.id}>
                {address.isDefault && <span className="badge badge--gold">پیش‌فرض</span>}
                <strong>{address.recipientName}</strong>
                <p className="muted">{address.province}، {address.city}</p>
                <p className="muted">{address.addressLine}</p>
                <small className="muted num">{address.postalCode} · {address.phone}</small>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
