"use client";

import { useState } from "react";
import { useShopState } from "@/lib/shop-state";

export function ProductPurchase({
  slug,
  name,
  priceToman,
}: {
  slug: string;
  name: string;
  priceToman: number | null;
}) {
  const { cart, add, changeQuantity } = useShopState();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const quantity = cart[slug] ?? 0;

  async function addToCart() {
    if (priceToman === null || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const persisted = await add(slug);
      setNotice(persisted
        ? `${name} به سبد خرید اضافه شد.`
        : "محصول به سبد موقت اضافه شد؛ برای ذخیره و تکمیل خرید وارد حساب کاربری شوید.");
    } catch (cause) {
      console.error("Could not add product to cart", cause);
      setNotice("افزودن محصول انجام نشد. دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  }

  async function updateQuantity(delta: number) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const persisted = await changeQuantity(slug, delta);
      setNotice(persisted
        ? "تعداد محصول به‌روزرسانی شد."
        : "تغییر تعداد فقط در سبد موقت ذخیره شد؛ برای ذخیره وارد حساب کاربری شوید.");
    } catch (cause) {
      console.error("Could not update product quantity", cause);
      setNotice("به‌روزرسانی تعداد انجام نشد. دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  }

  if (priceToman === null) {
    return <p className="product-unavailable" role="status">این محصول فعلاً قابل سفارش نیست؛ قیمت آن هنوز ثبت نشده است.</p>;
  }

  return (
    <div className="product-purchase">
      {quantity > 0 ? (
        <div className="product-quantity" aria-label={`تعداد ${name}`} aria-busy={busy}>
          <button type="button" aria-label={`کاهش تعداد ${name}`} disabled={busy} onClick={() => void updateQuantity(-1)}>−</button>
          <b>{quantity.toLocaleString("fa-IR")}</b>
          <button type="button" aria-label={`افزایش تعداد ${name}`} disabled={busy} onClick={() => void updateQuantity(1)}>+</button>
          <span className="visually-hidden" aria-live="polite">{quantity.toLocaleString("fa-IR")} عدد {name} در سبد خرید</span>
        </div>
      ) : (
        <button className="checkout-button" type="button" disabled={busy} aria-busy={busy} onClick={() => void addToCart()}>
          {busy ? "در حال افزودن…" : "افزودن به سبد خرید"}
        </button>
      )}
      {notice && <p className="product-purchase-notice" role="status" aria-live="polite">{notice}</p>}
    </div>
  );
}
