"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";

const wishlistSchema = z.array(z.object({
  productSlug: z.string(),
  name: z.string(),
  priceToman: z.number().nullable(),
  weight: z.string().nullable(),
  imageUrl: z.string().nullable(),
}));

export default function WishlistPage() {
  const [items, setItems] = useState<z.infer<typeof wishlistSchema>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { toggleFavorite } = useShopState();

  useEffect(() => {
    apiGet("/me/wishlist", wishlistSchema)
      .then(setItems)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "دریافت علاقه‌مندی‌ها ناموفق بود."))
      .finally(() => setLoading(false));
  }, []);

  async function removeItem(productSlug: string) {
    setError("");
    try {
      await apiRequest(
        `/me/wishlist/${encodeURIComponent(productSlug)}`,
        "DELETE",
        wishlistSchema,
      );
      setItems((current) => current.filter((item) => item.productSlug !== productSlug));
      await toggleFavorite(productSlug);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف از علاقه‌مندی‌ها ناموفق بود.");
    }
  }

  return (
    <main className="account-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">علاقه‌مندی‌های من</span>
      <h1>محصولات ذخیره‌شده</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p role="status">در حال دریافت علاقه‌مندی‌ها…</p> : items.length === 0 ? (
        <section className="empty-wishlist" role="status">
          <p>هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌ای.</p>
          <Link className="primary" href="/products">دیدن محصولات</Link>
        </section>
      ) : (
        <div className="wishlist-grid">
          {items.map((item) => (
            <article className="wishlist-card" key={item.productSlug}>
              <Link href={`/products/${item.productSlug}`}>
                <strong>{item.name}</strong>
                {item.weight && <small>{item.weight}</small>}
                <span>{item.priceToman === null ? "قیمت ثبت نشده" : `${item.priceToman.toLocaleString("fa-IR")} تومان`}</span>
              </Link>
              <button
                type="button"
                className="admin-secondary"
                onClick={() => void removeItem(item.productSlug)}
              >
                حذف
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
