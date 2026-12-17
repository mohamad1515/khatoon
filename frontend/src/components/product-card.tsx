"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useShopState } from "@/lib/shop-state";
import type { Product } from "@/lib/products";
import { Icon } from "@/components/icons";
import { Price } from "@/components/ui/price";
import { showToast } from "@/components/toast";

const GUEST_NOTE = "برای ذخیره وارد حساب کاربری شوید.";

export function ProductArt({ product, sizes }: { product: Product; sizes?: "lg" }) {
  if (product.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.imageUrl} alt={product.name} className="product-img" loading={sizes === "lg" ? "eager" : "lazy"} />;
  }
  return (
    <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
      <span className="pack-symbol" aria-hidden="true">{product.symbol}</span>
      <strong>خاتون</strong>
      <small>{product.name}</small>
    </div>
  );
}

export function WishlistButton({ product, className = "" }: { product: Product; className?: string }) {
  const { favorites, toggleFavorite } = useShopState();
  const isFavorite = favorites.includes(product.slug);

  async function toggle() {
    const persisted = await toggleFavorite(product.slug);
    const base = isFavorite ? `${product.name} از علاقه‌مندی‌ها حذف شد.` : `${product.name} به علاقه‌مندی‌ها اضافه شد.`;
    showToast(persisted ? base : `${base} ${GUEST_NOTE}`);
  }

  return (
    <button type="button" onClick={() => void toggle()} aria-pressed={isFavorite}
      aria-label={`${isFavorite ? "حذف" : "افزودن"} ${product.name} ${isFavorite ? "از" : "به"} علاقه‌مندی‌ها`}
      className={`wish-btn ${isFavorite ? "is-active" : ""} ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} aria-hidden="true">
        <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.5 1-1a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { cart, add } = useShopState();
  const inCart = cart[product.slug] ?? 0;
  const unavailable = product.priceToman === null;

  async function addToCart() {
    const persisted = await add(product.slug);
    showToast(persisted
      ? `${product.name} به سبد خرید اضافه شد.`
      : `${product.name} به سبد موقت اضافه شد؛ ${GUEST_NOTE}`);
  }

  return (
    <article className="pcard">
      <div className="pcard-media" style={{ "--tone": product.tone } as CSSProperties}>
        <Link href={`/products/${product.slug}`} aria-label={`مشاهدهٔ ${product.name}`} className="pcard-link">
          <ProductArt product={product} />
        </Link>
        <WishlistButton product={product} className="pcard-wish" />
      </div>
      <div className="pcard-body">
        <span className="pcard-cat">{product.subcategoryName}</span>
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        {product.weight && <span className="pcard-weight">{product.weight}</span>}
        <div className="pcard-foot">
          <Price value={product.priceToman} />
          <button type="button" className="pcard-add" disabled={unavailable} onClick={() => void addToCart()}
            aria-label={unavailable ? `قیمت ${product.name} ثبت نشده` : `افزودن ${product.name} به سبد`}
            title={unavailable ? "تا ثبت قیمت امکان افزودن به سبد نیست" : undefined}>
            <Icon name="bag" size={18} />
            <span>{inCart > 0 ? `در سبد (${inCart.toLocaleString("fa-IR")})` : "افزودن"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="در حال بارگذاری محصولات">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} style={{ display: "grid", gap: 10 }}>
          <span className="skeleton skeleton--img" />
          <span className="skeleton skeleton--text" style={{ width: "40%" }} />
          <span className="skeleton skeleton--text" style={{ width: "80%" }} />
          <span className="skeleton skeleton--text" style={{ width: "50%" }} />
        </div>
      ))}
    </div>
  );
}
