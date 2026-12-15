"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";
import { PageState } from "@/components/page-state";

const wishlistSchema = z.array(z.object({
  productSlug: z.string(),
  name: z.string(),
  priceToman: z.number().nullable(),
  weight: z.string().nullable(),
  imageUrl: z.string().nullable(),
}));

function fetchWishlist() {
  return apiGet("/me/wishlist", wishlistSchema);
}

export default function WishlistPage() {
  const [items, setItems] = useState<z.infer<typeof wishlistSchema>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingSlug, setRemovingSlug] = useState("");
  const { toggleFavorite } = useShopState();

  async function loadWishlist() {
    setLoading(true);
    setError("");
    try {
      setItems(await fetchWishlist());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "دریافت علاقه‌مندی‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchWishlist().then((result) => {
      if (active) setItems(result);
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "دریافت علاقه‌مندی‌ها ناموفق بود.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function removeItem(productSlug: string) {
    setRemovingSlug(productSlug);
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
    } finally {
      setRemovingSlug("");
    }
  }

  return (
    <main className="account-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">علاقه‌مندی‌های من</span>
      <h1>محصولات ذخیره‌شده</h1>
      {loading ? (
        <PageState kind="loading" title="در حال دریافت علاقه‌مندی‌ها" />
      ) : error && items.length === 0 ? (
        <PageState kind="error" title="علاقه‌مندی‌ها در دسترس نیستند" description={error}>
          <button className="primary" type="button" onClick={() => { setLoading(true); void loadWishlist(); }}>تلاش دوباره</button>
          <Link className="admin-secondary" href="/account">بازگشت به حساب کاربری</Link>
        </PageState>
      ) : items.length === 0 ? (
        <PageState kind="empty" title="هنوز محصولی ذخیره نکرده‌ای" description="محصولات دلخواهت را ذخیره کن تا راحت‌تر دوباره پیدایشان کنی.">
          <Link className="primary" href="/products">دیدن محصولات</Link>
        </PageState>
      ) : (
        <>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="wishlist-grid">
            {items.map((item) => (
              <article className="wishlist-card" key={item.productSlug} aria-busy={removingSlug === item.productSlug}>
                <Link className="wishlist-card-main" href={`/products/${item.productSlug}`}>
                  <span className="wishlist-card-media">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt="" loading="lazy" decoding="async" />
                    ) : <span aria-hidden="true">تصویر موجود نیست</span>}
                  </span>
                  <span className="wishlist-card-copy">
                    <strong>{item.name}</strong>
                    {item.weight && <small>{item.weight}</small>}
                    <b>{item.priceToman === null ? "قیمت ثبت نشده" : `${item.priceToman.toLocaleString("fa-IR")} تومان`}</b>
                  </span>
                </Link>
                <button
                  type="button"
                  className="admin-secondary"
                  aria-label={`حذف ${item.name} از علاقه‌مندی‌ها`}
                  disabled={removingSlug !== "" || loading}
                  onClick={() => void removeItem(item.productSlug)}
                >
                  {removingSlug === item.productSlug ? "در حال حذف…" : "حذف"}
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
