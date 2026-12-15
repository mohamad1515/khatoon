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
  const quantity = cart[slug] ?? 0;

  async function addToCart() {
    if (priceToman === null) return;
    setNotice("");
    try {
      const persisted = await add(slug);
      setNotice(persisted
        ? `${name} به سبد خرید اضافه شد.`
        : "محصول به سبد موقت اضافه شد؛ برای ذخیره و تکمیل خرید وارد حساب کاربری شوید.");
    } catch {
      setNotice("محصول به سبد موقت اضافه شد؛ برای ذخیره و تکمیل خرید وارد حساب کاربری شوید.");
    }
  }

  async function updateQuantity(delta: number) {
    setNotice("");
    try {
      const persisted = await changeQuantity(slug, delta);
      setNotice(persisted
        ? "تعداد محصول به‌روزرسانی شد."
        : "تغییر تعداد فقط در سبد موقت ذخیره شد؛ برای ذخیره وارد حساب کاربری شوید.");
    } catch {
      setNotice("تغییر تعداد فقط در سبد موقت ذخیره شد؛ برای ذخیره وارد حساب کاربری شوید.");
    }
  }

  if (priceToman === null) {
    return <p className="product-unavailable" role="status">این محصول فعلاً قابل سفارش نیست؛ قیمت آن هنوز ثبت نشده است.</p>;
  }

  return (
    <div className="product-purchase">
      {quantity > 0 ? (
        <div className="product-quantity" aria-label={`تعداد ${name}`}>
          <button type="button" aria-label={`کاهش تعداد ${name}`} onClick={() => void updateQuantity(-1)}>−</button>
          <b aria-live="polite">{quantity.toLocaleString("fa-IR")}</b>
          <button type="button" aria-label={`افزایش تعداد ${name}`} onClick={() => void updateQuantity(1)}>+</button>
        </div>
      ) : (
        <button className="checkout-button" type="button" onClick={() => void addToCart()}>
          افزودن به سبد خرید
        </button>
      )}
      {notice && <p className="product-purchase-notice" role="status">{notice}</p>}
    </div>
  );
}
