"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";
import { PageState } from "@/components/page-state";

const cartItemSchema = z.object({
  productSlug: z.string(),
  quantity: z.number(),
  name: z.string(),
  priceToman: z.number().nullable(),
  weight: z.string().nullable(),
  imageUrl: z.string().nullable(),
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
  subtotalToman: z.number(),
  discountToman: z.number().optional(),
  couponCode: z.string().nullable().optional(),
  shippingCostToman: z.number(),
  totalToman: z.number(),
  status: z.string(),
  paymentStatus: z.string(),
});

const paymentStatusLabels: Record<string, string> = {
  unpaid: "پرداخت‌نشده",
  paid: "پرداخت‌شده",
  refunded: "بازپرداخت‌شده",
  failed: "ناموفق",
};

export default function CheckoutPage() {
  const { clearCart } = useShopState();
  const [cart, setCart] = useState<z.infer<typeof cartItemSchema>[]>([]);
  const [addresses, setAddresses] = useState<z.infer<typeof addressSchema>[]>([]);
  const [addressId, setAddressId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const [error, setError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [order, setOrder] = useState<z.infer<typeof orderSchema> | null>(null);

  const loadCheckout = useCallback(async () => {
    try {
      const [nextCart, nextAddresses] = await Promise.all([
        apiGet("/cart", z.array(cartItemSchema)),
        apiGet("/me/addresses", z.array(addressSchema)),
      ]);
      setError("");
      setLoadFailed(false);
      setCart(nextCart);
      setAddresses(nextAddresses);
      setAddressId(nextAddresses.find((item) => item.isDefault)?.id ?? nextAddresses[0]?.id ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "عدم دسترسی به حساب کاربری");
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCheckout();
  }, [loadCheckout]);

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setAddingAddress(true);
    const form = new FormData(event.currentTarget);
    try {
      const created = await apiRequest("/me/addresses", "POST", addressSchema, {
        recipientName: form.get("recipientName"),
        phone: form.get("phone"),
        province: form.get("province"),
        city: form.get("city"),
        postalCode: form.get("postalCode"),
        addressLine: form.get("addressLine"),
        isDefault: true,
      });
      setAddresses((current) => [...current, created]);
      setAddressId(created.id);
      formElement.reset();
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
      const created = await apiRequest("/orders", "POST", orderSchema, {
        addressId,
        couponCode: couponCode.trim() || undefined,
      });
      clearCart();
      setOrder(created);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ثبت سفارش ناموفق بود");
    } finally {
      setSubmitting(false);
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.priceToman ?? 0) * item.quantity, 0);

  if (loading) {
    return (
      <main className="checkout-page">
        <h1>تکمیل خرید</h1>
        <PageState kind="loading" title="در حال آماده‌سازی خرید" description="سبد و نشانی‌های تحویل در حال دریافت هستند." />
      </main>
    );
  }
  if (loadFailed) {
    return (
      <main className="checkout-page">
        <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
        <h1>تکمیل خرید</h1>
        <PageState kind="error" title="اطلاعات خرید در دسترس نیست" description={error}>
          <button className="primary" type="button" onClick={() => { setLoading(true); void loadCheckout(); }}>تلاش دوباره</button>
          <Link className="admin-secondary" href="/account">رفتن به حساب کاربری</Link>
        </PageState>
      </main>
    );
  }
  if (order) {
    return (
      <main className="checkout-page">
        <section className="checkout-success" role="status">
          <span className="eyebrow">ثبت سفارش انجام شد</span>
          <h1>شماره سفارش {order.orderNumber}</h1>
          <p>وضعیت پرداخت: {paymentStatusLabels[order.paymentStatus] ?? order.paymentStatus}</p>
          {order.paymentStatus === "unpaid" && <p>درگاه پرداخت آنلاین هنوز فعال نیست؛ این سفارش بدون پرداخت ثبت شده است.</p>}
          <div className="checkout-summary">
            <div className="checkout-item"><span>جمع کالاها</span><b>{order.subtotalToman.toLocaleString("fa-IR")} تومان</b></div>
            {(order.discountToman ?? 0) > 0 && (
              <div className="checkout-item"><span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span><b>-{(order.discountToman ?? 0).toLocaleString("fa-IR")} تومان</b></div>
            )}
            <div className="checkout-item"><span>هزینه ارسال</span><b>{order.shippingCostToman.toLocaleString("fa-IR")} تومان</b></div>
            <div className="checkout-total"><span>مبلغ نهایی</span><b>{order.totalToman.toLocaleString("fa-IR")} تومان</b></div>
          </div>
          <div className="checkout-success-actions">
            <Link className="primary" href={`/account/orders/${order.id}`}>مشاهده جزئیات سفارش</Link>
            <Link className="admin-secondary" href="/">بازگشت به فروشگاه</Link>
          </div>
        </section>
      </main>
    );
  }
  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
        <h1>تکمیل خرید</h1>
        <PageState kind="empty" title="سبد خرید خالی است" description="برای ادامهٔ خرید، محصولی را به سبدت اضافه کن.">
          <Link className="primary" href="/products">دیدن محصولات</Link>
        </PageState>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
      <h1>تکمیل خرید</h1>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="checkout-grid">
        <section>
          <h2>آدرس تحویل</h2>
          {addresses.length > 0 && (
            <div className="address-list">
              {addresses.map((address) => (
                <label key={address.id}>
                  <input type="radio" name="address" value={address.id} checked={addressId === address.id} onChange={() => setAddressId(address.id)} />
                  <span><strong>{address.recipientName}</strong><br />{address.province}، {address.city}، {address.addressLine} — {address.postalCode}</span>
                </label>
              ))}
            </div>
          )}
          <form className="address-form" onSubmit={addAddress}>
            <label>
              نام گیرنده
              <input name="recipientName" placeholder="نام گیرنده" autoComplete="name" required minLength={2} />
            </label>
            <label>
              شماره تماس
              <input name="phone" placeholder="شماره تماس" inputMode="tel" autoComplete="tel" required minLength={7} />
            </label>
            <label>
              استان
              <input name="province" placeholder="استان" autoComplete="address-level1" required minLength={2} />
            </label>
            <label>
              شهر
              <input name="city" placeholder="شهر" autoComplete="address-level2" required minLength={2} />
            </label>
            <label>
              کد پستی
              <input name="postalCode" placeholder="کد پستی" inputMode="numeric" autoComplete="postal-code" required minLength={3} />
            </label>
            <label className="address-form-wide">
              آدرس کامل
              <textarea name="addressLine" placeholder="آدرس کامل" autoComplete="street-address" required minLength={5} />
            </label>
            <button className="primary" type="submit" aria-busy={addingAddress} disabled={addingAddress}>
              {addingAddress ? "در حال ثبت آدرس…" : "ثبت آدرس جدید"}
            </button>
          </form>
        </section>

        <aside className="checkout-summary">
          <h2>خلاصه سفارش</h2>
          {cart.map((item) => (
            <div className="checkout-item" key={item.productSlug}>
              <span>{item.name} × {item.quantity.toLocaleString("fa-IR")}</span>
              <b>{((item.priceToman ?? 0) * item.quantity).toLocaleString("fa-IR")} تومان</b>
            </div>
          ))}
          <div className="checkout-item"><span>جمع کالاها</span><b>{subtotal.toLocaleString("fa-IR")} تومان</b></div>
          <label className="checkout-coupon">
            کد تخفیف
            <input
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
              maxLength={40}
              placeholder="مثلاً KHATOON10"
            />
          </label>
          <p>هزینه ارسال در مبلغ نهایی سفارش لحاظ می‌شود.</p>
          <p>درگاه پرداخت آنلاین هنوز فعال نیست؛ با ثبت سفارش، سفارش بدون پرداخت ذخیره می‌شود.</p>
          <button className="checkout-button" type="button" aria-busy={submitting} disabled={!addressId || submitting} onClick={submitOrder}>
            {submitting ? "در حال ثبت سفارش…" : "ثبت سفارش بدون پرداخت"}
          </button>
        </aside>
      </div>
    </main>
  );
}
