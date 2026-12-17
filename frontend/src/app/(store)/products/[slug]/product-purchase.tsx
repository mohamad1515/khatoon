"use client";

import { useState } from "react";
import { useShopState } from "@/lib/shop-state";
import type { Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";
import { WishlistButton } from "@/components/product-card";
import { showToast } from "@/components/toast";

const GUEST_NOTE = "برای ذخیره و تکمیل خرید وارد حساب کاربری شوید.";

export function ProductPurchase({ product }: { product: Product }) {
  const { cart, changeQuantity } = useShopState();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const inCart = cart[product.slug] ?? 0;

  async function addToCart() {
    setBusy(true);
    try {
      const persisted = await changeQuantity(product.slug, quantity);
      showToast(persisted ? `${product.name} به سبد خرید اضافه شد.` : `محصول به سبد موقت اضافه شد؛ ${GUEST_NOTE}`);
      setQuantity(1);
    } finally {
      setBusy(false);
    }
  }

  async function updateCart(delta: number) {
    const persisted = await changeQuantity(product.slug, delta);
    showToast(persisted ? "تعداد محصول به‌روزرسانی شد." : `تغییر تعداد فقط در سبد موقت ذخیره شد؛ ${GUEST_NOTE}`, persisted ? "success" : "error");
  }

  if (product.priceToman === null) {
    return (
      <div className="purchase">
        <p className="alert alert--info" role="status">این محصول فعلاً قابل سفارش نیست؛ قیمت آن هنوز ثبت نشده است.</p>
        <WishlistButton product={product} className="wish-btn--outline" />
      </div>
    );
  }

  return (
    <div className="purchase">
      <div className="purchase-row">
        <div className="stepper" role="group" aria-label={`تعداد ${product.name}`}>
          <button type="button" aria-label="کاهش تعداد" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
          <b className="num" aria-live="polite">{formatNumber(quantity)}</b>
          <button type="button" aria-label="افزایش تعداد" disabled={quantity >= 99} onClick={() => setQuantity((value) => Math.min(99, value + 1))}>+</button>
        </div>
        <button className="btn purchase-add" type="button" disabled={busy} onClick={() => void addToCart()}>
          {busy ? <span className="spinner" aria-hidden="true" /> : <Icon name="bag" size={20} />} افزودن به سبد خرید
        </button>
        <WishlistButton product={product} className="wish-btn--outline" />
      </div>
      {inCart > 0 && (
        <div className="in-cart" role="status">
          <span><Icon name="check" size={18} /> {formatNumber(inCart)} عدد در سبد شما</span>
          <div className="stepper stepper--sm">
            <button type="button" aria-label={`کاهش تعداد ${product.name} در سبد`} onClick={() => void updateCart(-1)}>−</button>
            <b className="num">{formatNumber(inCart)}</b>
            <button type="button" aria-label={`افزایش تعداد ${product.name} در سبد`} onClick={() => void updateCart(1)}>+</button>
          </div>
        </div>
      )}
    </div>
  );
}
