"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";
import { addressSchema, type Address } from "@/lib/schemas";
import { formatNumber, paymentStatusLabels, toman } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/icons";
import { showToast } from "@/components/toast";

const cartItemSchema = z.object({
  productSlug: z.string(),
  quantity: z.number(),
  name: z.string(),
  priceToman: z.number().nullable(),
  weight: z.string().nullable(),
  imageUrl: z.string().nullable(),
});
const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  subtotalToman: z.number(),
  discountToman: z.number().optional(),
  couponCode: z.string().nullable().optional(),
  shippingCostToman: z.number(),
  totalToman: z.number(),
  status: z.string(),
  paymentStatus: z.string(),
});

export default function CheckoutPage() {
  const { clearCart } = useShopState();
  const [cart, setCart] = useState<z.infer<typeof cartItemSchema>[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [order, setOrder] = useState<z.infer<typeof orderSchema> | null>(null);

  useEffect(() => {
    Promise.all([
      apiGet("/cart", z.array(cartItemSchema)),
      apiGet("/me/addresses", z.array(addressSchema)),
    ]).then(([nextCart, nextAddresses]) => {
      setCart(nextCart);
      setAddresses(nextAddresses);
      setAddressId(nextAddresses.find((item) => item.isDefault)?.id ?? nextAddresses[0]?.id ?? "");
    }).catch((cause: unknown) => {
      setLoadFailed(true);
      setError(cause instanceof Error ? cause.message : "عدم دسترسی به حساب کاربری");
    }).finally(() => setLoading(false));
  }, []);

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setAddingAddress(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const created = await apiRequest("/me/addresses", "POST", addressSchema, {
        recipientName: data.get("recipientName"),
        phone: data.get("phone"),
        province: data.get("province"),
        city: data.get("city"),
        postalCode: data.get("postalCode"),
        addressLine: data.get("addressLine"),
        isDefault: true,
      });
      setAddresses((current) => [...current, created]);
      setAddressId(created.id);
      form.reset();
      showToast("آدرس جدید ثبت شد.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ثبت آدرس ناموفق بود");
    } finally {
      setAddingAddress(false);
    }
  }

  async function submitOrder() {
    setError("");
    if (!addressId) {
      setError("ابتدا آدرس تحویل را ثبت کنید.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await apiRequest("/orders", "POST", orderSchema, { addressId, couponCode: couponCode.trim() || undefined });
      clearCart();
      setOrder(created);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ثبت سفارش ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.priceToman ?? 0) * item.quantity, 0);
  const crumbs = [{ label: "خانه", href: "/" }, { label: "تکمیل خرید" }];

  if (loading) {
    return (
      <div className="page container" role="status" aria-busy="true" aria-label="در حال آماده‌سازی صفحهٔ تکمیل خرید">
        <span className="skeleton skeleton--title" />
        <div className="checkout-grid">
          <span className="skeleton" style={{ height: 360, borderRadius: 20 }} />
          <span className="skeleton" style={{ height: 280, borderRadius: 20 }} />
        </div>
      </div>
    );
  }

  if (order) {
    return (
      <div className="page container container--narrow">
        <section className="card checkout-success" role="status">
          <span className="success-mark"><Icon name="check" size={32} /></span>
          <span className="eyebrow">ثبت سفارش انجام شد</span>
          <h1>شمارهٔ سفارش {order.orderNumber}</h1>
          <p className="muted">وضعیت پرداخت: {paymentStatusLabels[order.paymentStatus] ?? order.paymentStatus}</p>
          {order.paymentStatus === "unpaid" && <p className="alert alert--info">درگاه پرداخت آنلاین هنوز فعال نیست؛ این سفارش بدون پرداخت ثبت شده است.</p>}
          <div className="summary-lines">
            <div><span>جمع کالاها</span><b className="num">{toman(order.subtotalToman)}</b></div>
            {(order.discountToman ?? 0) > 0 && <div><span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span><b className="num">−{toman(order.discountToman ?? 0)}</b></div>}
            <div><span>هزینهٔ ارسال</span><b className="num">{toman(order.shippingCostToman)}</b></div>
            <div className="summary-total"><span>مبلغ نهایی</span><b className="num">{toman(order.totalToman)}</b></div>
          </div>
          <div className="success-actions">
            <Link className="btn" href={`/account/orders/${order.id}`}>مشاهدهٔ جزئیات سفارش</Link>
            <Link className="btn btn--secondary" href="/">بازگشت به فروشگاه</Link>
          </div>
        </section>
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="page container">
        <Breadcrumb items={crumbs} />
        <EmptyState icon="user" title="برای تکمیل خرید وارد حساب شو" text={error || "دسترسی به حساب کاربری ممکن نیست."} actionHref="/login?next=/checkout" actionLabel="ورود به حساب">
          <Link className="link-arrow" href="/register">حساب نداری؟ ثبت‌نام</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="page container">
      <Breadcrumb items={crumbs} />
      <h1>تکمیل خرید</h1>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="checkout-grid">
        <div className="stack">
          <section className="card" aria-labelledby="addr-title">
            <h2 id="addr-title" className="card-title"><span className="step-no">۱</span> آدرس تحویل</h2>
            {addresses.length > 0 && (
              <div className="address-list" role="radiogroup" aria-label="انتخاب آدرس">
                {addresses.map((address) => (
                  <label key={address.id} className={`address-option ${addressId === address.id ? "is-selected" : ""}`}>
                    <input type="radio" name="address" value={address.id} checked={addressId === address.id} onChange={() => setAddressId(address.id)} />
                    <span><strong>{address.recipientName}</strong><br /><span className="muted">{address.province}، {address.city}، {address.addressLine} — {address.postalCode}</span></span>
                  </label>
                ))}
              </div>
            )}
            <details className="address-details" open={addresses.length === 0}>
              <summary className="btn btn--secondary btn--sm"><Icon name="plus" size={16} /> ثبت آدرس جدید</summary>
              <form className="form-grid" onSubmit={addAddress}>
                <div className="field"><label htmlFor="recipientName">نام گیرنده</label><input id="recipientName" name="recipientName" autoComplete="name" required minLength={2} /></div>
                <div className="field"><label htmlFor="phone">شمارهٔ تماس</label><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={7} /></div>
                <div className="field"><label htmlFor="province">استان</label><input id="province" name="province" autoComplete="address-level1" required minLength={2} /></div>
                <div className="field"><label htmlFor="city">شهر</label><input id="city" name="city" autoComplete="address-level2" required minLength={2} /></div>
                <div className="field"><label htmlFor="postalCode">کد پستی</label><input id="postalCode" name="postalCode" inputMode="numeric" autoComplete="postal-code" required minLength={3} /></div>
                <div className="field wide"><label htmlFor="addressLine">آدرس کامل</label><textarea id="addressLine" name="addressLine" autoComplete="street-address" required minLength={5} /></div>
                <div className="wide"><button className="btn" type="submit" disabled={addingAddress}>{addingAddress ? <><span className="spinner" aria-hidden="true" /> در حال ثبت آدرس…</> : "ثبت آدرس"}</button></div>
              </form>
            </details>
          </section>
        </div>

        <aside className="card summary" aria-labelledby="sum-title">
          <h2 id="sum-title" className="card-title"><span className="step-no">۲</span> خلاصهٔ سفارش</h2>
          {cart.length === 0 ? (
            <div className="stack"><p className="muted">سبد پایدار خالی است.</p><Link className="btn btn--secondary btn--sm" href="/products">دیدن محصولات</Link></div>
          ) : (
            <ul className="summary-items">
              {cart.map((item) => (
                <li key={item.productSlug}>
                  <span className="summary-thumb">
                    {item.imageUrl
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={item.imageUrl} alt="" /> : <Icon name="package" size={20} />}
                  </span>
                  <span className="summary-name">{item.name}<small className="muted num"> × {formatNumber(item.quantity)}</small></span>
                  <b className="num">{toman((item.priceToman ?? 0) * item.quantity)}</b>
                </li>
              ))}
            </ul>
          )}
          <div className="summary-lines">
            <div><span>جمع کالاها</span><b className="num">{toman(subtotal)}</b></div>
          </div>
          <div className="field">
            <label htmlFor="coupon">کد تخفیف</label>
            <input id="coupon" value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} maxLength={40} placeholder="مثلاً KHATOON10" autoComplete="off" />
          </div>
          <p className="muted" style={{ fontSize: "var(--fs-xs)" }}>هزینهٔ ارسال در مبلغ نهایی سفارش لحاظ می‌شود. درگاه پرداخت آنلاین هنوز فعال نیست؛ با ثبت سفارش، سفارش بدون پرداخت ذخیره می‌شود.</p>
          <button className="btn btn--block" type="button" disabled={cart.length === 0 || !addressId || submitting} onClick={submitOrder}>
            {submitting ? <><span className="spinner" aria-hidden="true" /> در حال ثبت سفارش…</> : "ثبت سفارش بدون پرداخت"}
          </button>
        </aside>
      </div>
    </div>
  );
}
