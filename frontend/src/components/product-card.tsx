"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import Link from "next/link";
import { useShopState } from "@/lib/shop-state";
import type { Product } from "@/lib/products";

const toman = (price: number) => `${price.toLocaleString("fa-IR")} تومان`;

export function ProductCard({ product }: { product: Product }) {
  const { favorites, add, toggleFavorite } = useShopState();
  const [notice, setNotice] = useState("");
  const isFavorite = favorites.includes(product.slug);

  async function addToCart() {
    const persisted = await add(product.slug);
    setNotice(persisted
      ? `${product.name} به سبد خرید اضافه شد.`
      : "محصول به سبد موقت اضافه شد؛ برای ذخیره وارد حساب کاربری شوید.");
  }

  async function updateFavorite() {
    const persisted = await toggleFavorite(product.slug);
    setNotice(persisted
      ? isFavorite
        ? `${product.name} از علاقه‌مندی‌ها حذف شد.`
        : `${product.name} به علاقه‌مندی‌ها اضافه شد.`
      : "تغییر علاقه‌مندی فقط در مرورگر ذخیره شد؛ برای ذخیره وارد حساب کاربری شوید.");
  }

  return (
    <article className="product">
      <div className="product-media">
        <Link
          className="product-art food-product-art"
          href={`/products/${product.slug}`}
          style={{ "--tone": product.tone } as CSSProperties}
          aria-label={`مشاهدهٔ ${product.name}`}
        >
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} className="catalog-product-image" loading="lazy" />
          ) : (
            <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
              <div className="pack-top" />
              <b>{product.symbol}</b>
              <strong>خاتون</strong>
              <span>{product.name}</span>
            </div>
          )}
        </Link>
        <span className="product-category-badge">{product.subcategoryName}</span>
      </div>

      <div className="product-title-row">
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        {product.weight && <span className="product-weight">{product.weight}</span>}
      </div>
      {product.description && <p className="product-description">{product.description}</p>}

      <div className="product-price-row">
        <span>قیمت</span>
        <strong className="price">{product.priceToman === null ? "ثبت نشده" : toman(product.priceToman)}</strong>
      </div>

      <div className="product-actions">
        <button
          type="button"
          onClick={() => void updateFavorite()}
          aria-label={`${isFavorite ? "حذف" : "افزودن"} ${product.name} ${isFavorite ? "از" : "به"} علاقه‌مندی‌ها`}
          aria-pressed={isFavorite}
          className={`heart ${isFavorite ? "is-favorite" : ""}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} aria-hidden="true">
            <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.5 1-1a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={product.priceToman === null ? `قیمت ${product.name} ثبت نشده` : `افزودن ${product.name} به سبد`}
          title={product.priceToman === null ? "تا ثبت قیمت امکان افزودن به سبد نیست" : undefined}
          disabled={product.priceToman === null}
          onClick={() => void addToCart()}
          className="add-to-cart"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 8h12l1 12H5L6 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span className="add-to-cart-label">
            <span>افزودن</span><span className="add-to-cart-long"> به سبد</span>
          </span>
        </button>
      </div>
      {notice && <p className="product-card-notice" role="status" aria-live="polite">{notice}</p>}
    </article>
  );
}
