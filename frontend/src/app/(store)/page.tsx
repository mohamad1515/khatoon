export const dynamic = "force-dynamic";

import type { CSSProperties } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type CatalogCategory, type Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";

export default async function Home() {
  let categories: CatalogCategory[] = [];
  let products: Product[] = [];
  let failed = false;
  try {
    [categories, products] = await Promise.all([
      apiGet("/categories", categoriesSchema),
      apiGet("/products?pageSize=8&sort=featured", productsSchema),
    ]);
  } catch {
    failed = true;
  }

  const photos = products.filter((product) => product.imageUrl).slice(0, 3);

  return (
    <>
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow">از آشپزخانهٔ خاتون</span>
          <h1 id="hero-title">عطرِ خانه،<br /><em>توی هر قاشق.</em></h1>
          <p>ادویه‌های تک‌ماده‌ای و ترکیبی، سبزیجات خشک و دانه‌های خوراکی؛ برای عطر و طعم آشپزی خانگی.</p>
          <div className="hero-actions">
            <Link className="btn" href="/products">دیدن محصولات <Icon name="arrow-left" size={18} /></Link>
            <Link className="btn btn--secondary" href="#collections">دسته‌بندی‌ها</Link>
          </div>
        </div>
        <div className="hero-visual">
          {photos.length > 0 ? photos.map((product, index) => (
            <Link key={product.slug} href={`/products/${product.slug}`} className={`hero-photo hero-photo--${index + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.imageUrl ?? ""} alt={product.name} loading={index === 0 ? "eager" : "lazy"} />
            </Link>
          )) : categories.slice(0, 3).map((category, index) => (
            <div key={category.slug} className={`hero-photo hero-photo--${index + 1} hero-tile`} style={{ "--tone": category.tone } as CSSProperties}>
              <span>{category.symbol}</span><b>{category.name}</b>
            </div>
          ))}
        </div>
      </section>

      {failed && (
        <div className="container"><p className="alert alert--error" role="alert">
          دریافت دسته‌بندی‌ها و محصولات با خطا روبه‌رو شد. اتصال سرویس را بررسی کنید.
        </p></div>
      )}

      {categories.length > 0 && (
        <section id="collections" className="home-section container" aria-labelledby="cat-title">
          <div className="section-head">
            <div><span className="eyebrow">از هر گوشهٔ آشپزخانه</span><h2 id="cat-title">چی می‌پزی امروز؟</h2></div>
            <Link className="link-arrow" href="/products">همهٔ محصولات <Icon name="arrow-left" size={16} /></Link>
          </div>
          <ul className="category-grid">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link className="category-card" href={`/categories/${category.slug}`} style={{ "--tone": category.tone } as CSSProperties}>
                  <span className="category-symbol" aria-hidden="true">{category.symbol}</span>
                  <b>{category.name}</b>
                  <small className="num">{formatNumber(category.subcategories.length)} زیرمجموعه</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <section className="home-section container" aria-labelledby="featured-title">
          <div className="section-head">
            <div><span className="eyebrow">از کاتالوگ خاتون</span><h2 id="featured-title">محصولات خاتون</h2></div>
            <Link className="link-arrow" href="/products">دیدن همه <Icon name="arrow-left" size={16} /></Link>
          </div>
          <div className="product-grid product-grid--4">
            {products.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        </section>
      )}

      <section className="home-section container" aria-label="کمپین‌ها">
        <div className="campaign-grid">
          <article className="campaign campaign--green">
            <span className="eyebrow">کمپین عطر ادویه</span>
            <h2>یک ذره ادویه، یک دنیا عطر.</h2>
            <p>از ادویه‌های تک‌ماده‌ای تا ترکیب‌های مخصوص غذاهای ایرانی و گریل.</p>
            <Link className="btn btn--accent" href="/products">دیدن ادویه‌ها <Icon name="arrow-left" size={18} /></Link>
          </article>
          <article className="campaign campaign--cream">
            <span className="eyebrow">گیاهان معطر برای آشپزی</span>
            <h2>طعم‌های آشنا، همیشه در دسترس.</h2>
            <p>از نعنا و شوید خشک تا سبزی‌های معطر؛ محصولات را در زیرمجموعهٔ دلخواهت پیدا کن.</p>
            <Link className="btn" href="/products">دیدن سبزیجات خشک <Icon name="arrow-left" size={18} /></Link>
          </article>
        </div>
      </section>

      <section id="story" className="home-section container story" aria-labelledby="story-title">
        <span className="eyebrow">قصهٔ خاتون</span>
        <h2 id="story-title">بعضی طعم‌ها، از <em>خانه و دست‌های باحوصله</em> می‌آیند.</h2>
        <Link className="link-arrow" href="/products">محصولات خانگی خاتون <Icon name="arrow-left" size={16} /></Link>
      </section>
    </>
  );
}
