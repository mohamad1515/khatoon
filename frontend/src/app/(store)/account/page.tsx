"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { notifyAuthChanged } from "@/lib/auth-events";
import { resetShopState } from "@/lib/shop-state";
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
  const router = useRouter();
  const [profile, setProfile] = useState<z.infer<typeof profileSchema> | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<z.infer<typeof orderSchema>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState("");
  const [addressBusyId, setAddressBusyId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  async function logout() {
    setError("");
    setLogoutBusy(true);
    try {
      await apiRequest("/auth/logout", "POST", z.object({ success: z.boolean() }));
      await resetShopState();
      notifyAuthChanged();
      router.push("/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "خروج از حساب ناموفق بود");
      setLogoutBusy(false);
    }
  }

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

  async function setDefaultAddress(addressId: string) {
    setError("");
    setAddressBusyId(addressId);
    try {
      const updated = await apiRequest(`/me/addresses/${encodeURIComponent(addressId)}`, "PATCH", addressSchema, { isDefault: true });
      setAddresses((current) => current.map((item) => (
        item.id === updated.id ? updated : { ...item, isDefault: false }
      )));
      showToast("آدرس پیش‌فرض تغییر کرد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تغییر آدرس پیش‌فرض ناموفق بود");
    } finally {
      setAddressBusyId("");
    }
  }

  async function updateAddress(event: FormEvent<HTMLFormElement>, addressId: string) {
    event.preventDefault();
    setError("");
    setAddressBusyId(addressId);
    const data = new FormData(event.currentTarget);
    try {
      const updated = await apiRequest(`/me/addresses/${encodeURIComponent(addressId)}`, "PATCH", addressSchema, {
        recipientName: data.get("recipientName"),
        phone: data.get("phone"),
        province: data.get("province"),
        city: data.get("city"),
        postalCode: data.get("postalCode"),
        addressLine: data.get("addressLine"),
      });
      setAddresses((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setEditingAddressId("");
      showToast("آدرس به‌روزرسانی شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "به‌روزرسانی آدرس ناموفق بود");
    } finally {
      setAddressBusyId("");
    }
  }

  async function deleteAddress(addressId: string) {
    setError("");
    setAddressBusyId(addressId);
    try {
      await apiRequest(`/me/addresses/${encodeURIComponent(addressId)}`, "DELETE", z.object({ success: z.boolean() }));
      setAddresses((current) => {
        const removed = current.find((item) => item.id === addressId);
        const remaining = current.filter((item) => item.id !== addressId);
        if (removed?.isDefault && remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
          return remaining.map((item, index) => (index === 0 ? { ...item, isDefault: true } : item));
        }
        return remaining;
      });
      setConfirmDeleteId("");
      if (editingAddressId === addressId) setEditingAddressId("");
      showToast("آدرس حذف شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف آدرس ناموفق بود");
    } finally {
      setAddressBusyId("");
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
        <button className="btn btn--secondary btn--sm profile-logout" type="button" disabled={logoutBusy} onClick={() => void logout()}>
          {logoutBusy ? "در حال خروج…" : "خروج از حساب"}
        </button>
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
          <Link className="link-arrow" href="/checkout">ثبت آدرس جدید <Icon name="arrow-left" size={16} /></Link>
        </div>
        {addresses.length === 0 ? <p className="muted">هنوز آدرس ثبت نشده است.</p> : (
          <div className="address-grid">
            {addresses.map((address) => (
              <article className="card" key={address.id}>
                {address.isDefault && <span className="badge badge--gold">پیش‌فرض</span>}
                {editingAddressId === address.id ? (
                  <form className="form-grid" aria-label={`ویرایش آدرس ${address.recipientName}`} onSubmit={(event) => void updateAddress(event, address.id)}>
                    <div className="field"><label htmlFor={`recipientName-${address.id}`}>نام گیرنده</label><input id={`recipientName-${address.id}`} name="recipientName" defaultValue={address.recipientName} autoComplete="name" required minLength={2} /></div>
                    <div className="field"><label htmlFor={`phone-${address.id}`}>شمارهٔ تماس</label><input id={`phone-${address.id}`} name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={address.phone} required minLength={7} /></div>
                    <div className="field"><label htmlFor={`province-${address.id}`}>استان</label><input id={`province-${address.id}`} name="province" autoComplete="address-level1" defaultValue={address.province} required minLength={2} /></div>
                    <div className="field"><label htmlFor={`city-${address.id}`}>شهر</label><input id={`city-${address.id}`} name="city" autoComplete="address-level2" defaultValue={address.city} required minLength={2} /></div>
                    <div className="field"><label htmlFor={`postalCode-${address.id}`}>کد پستی</label><input id={`postalCode-${address.id}`} name="postalCode" inputMode="numeric" autoComplete="postal-code" defaultValue={address.postalCode} required minLength={3} /></div>
                    <div className="field wide"><label htmlFor={`addressLine-${address.id}`}>آدرس کامل</label><textarea id={`addressLine-${address.id}`} name="addressLine" autoComplete="street-address" defaultValue={address.addressLine} required minLength={5} /></div>
                    <div className="wide address-actions">
                      <button className="btn btn--sm" type="submit" disabled={addressBusyId === address.id}>{addressBusyId === address.id ? "در حال ذخیره…" : "ذخیرهٔ آدرس"}</button>
                      <button className="btn btn--secondary btn--sm" type="button" onClick={() => setEditingAddressId("")}>انصراف</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <strong>{address.recipientName}</strong>
                    <p className="muted">{address.province}، {address.city}</p>
                    <p className="muted">{address.addressLine}</p>
                    <small className="muted num">{address.postalCode} · {address.phone}</small>
                    <div className="address-actions">
                      {!address.isDefault && (
                        <button className="btn btn--secondary btn--sm" type="button" disabled={addressBusyId === address.id} onClick={() => void setDefaultAddress(address.id)}>پیش‌فرض کردن</button>
                      )}
                      <button className="btn btn--secondary btn--sm" type="button" disabled={addressBusyId === address.id} onClick={() => { setConfirmDeleteId(""); setEditingAddressId(address.id); }}>ویرایش</button>
                      {confirmDeleteId === address.id ? (
                        <>
                          <button className="btn btn--danger btn--sm" type="button" disabled={addressBusyId === address.id} onClick={() => void deleteAddress(address.id)}>{addressBusyId === address.id ? "در حال حذف…" : "تأیید حذف"}</button>
                          <button className="btn btn--secondary btn--sm" type="button" onClick={() => setConfirmDeleteId("")}>انصراف</button>
                        </>
                      ) : (
                        <button className="btn btn--secondary btn--sm" type="button" disabled={addressBusyId === address.id} onClick={() => setConfirmDeleteId(address.id)}>حذف</button>
                      )}
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
