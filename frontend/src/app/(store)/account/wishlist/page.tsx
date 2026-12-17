"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { useShopState } from "@/lib/shop-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Price } from "@/components/ui/price";
import { Icon } from "@/components/icons";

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
  const { removeFavorite } = useShopState();

  useEffect(() => {
    apiGet("/me/wishlist", wishlistSchema)
      .then(setItems)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "دریافت علاقه‌مندی‌ها ناموفق بود."))
      .finally(() => setLoading(false));
  }, []);

  async function removeItem(productSlug: string) {
    setError("");
    try {
      const persisted = await removeFavorite(productSlug);
      if (!persisted) {
        setError("حذف از علاقه‌مندی‌ها ناموفق بود.");
        return;
      }
      setItems((current) => current.filter((item) => item.productSlug !== productSlug));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حذف از علاقه‌مندی‌ها ناموفق بود.");
    }
  }

  return (
    <div className="stack-lg">
      <header>
        <span className="eyebrow">علاقه‌مندی‌های من</span>
        <h1>محصولات ذخیره‌شده</h1>
      </header>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? (
        <div className="product-grid product-grid--3" aria-busy="true" role="status" aria-label="در حال دریافت علاقه‌مندی‌ها">
          {[0, 1, 2].map((key) => <span key={key} className="skeleton skeleton--img" />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon="heart" title="هنوز محصولی ذخیره نکرده‌ای" text="روی قلب کنار هر محصول بزن تا اینجا بماند." actionHref="/products" actionLabel="دیدن محصولات" />
      ) : (
        <div className="product-grid product-grid--3">
          {items.map((item) => (
            <article className="pcard" key={item.productSlug}>
              <div className="pcard-media" style={{ "--tone": "#405b43" } as CSSProperties}>
                <Link className="pcard-link" href={`/products/${item.productSlug}`} aria-label={`مشاهدهٔ ${item.name}`}>
                  {item.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img className="product-img" src={item.imageUrl} alt={item.name} loading="lazy" />
                    : <div className="food-pack" role="img" aria-label={item.name}><span className="pack-symbol" aria-hidden="true"><Icon name="leaf" size={36} /></span><strong>خاتون</strong><small>{item.name}</small></div>}
                </Link>
              </div>
              <div className="pcard-body">
                <h3><Link href={`/products/${item.productSlug}`}>{item.name}</Link></h3>
                {item.weight && <span className="pcard-weight">{item.weight}</span>}
                <div className="pcard-foot">
                  <Price value={item.priceToman} />
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => void removeItem(item.productSlug)}><Icon name="trash" size={16} /> حذف</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
