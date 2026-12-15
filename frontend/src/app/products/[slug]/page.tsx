import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { apiGet, ApiError } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";
import { ProductPurchase } from "./product-purchase";

type ProductLookup =
  | { status: "found"; product: Product }
  | { status: "not-found" }
  | { status: "unavailable" };

async function loadProduct(slug: string, logFailure = true): Promise<ProductLookup> {
  try {
    return {
      status: "found",
      product: await apiGet(`/products/${encodeURIComponent(slug)}`, productsSchema.element),
    };
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) {
      return { status: "not-found" };
    }
    if (logFailure) console.error("Could not load product detail", cause);
    return { status: "unavailable" };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadProduct(slug, false);
  if (result.status !== "found") {
    return {
      title: result.status === "not-found" ? "محصول پیدا نشد" : "محصول در دسترس نیست",
      robots: { index: false, follow: false },
    };
  }

  const { product } = result;
  return {
    title: product.name,
    description: product.description ?? `${product.name} در کاتالوگ محصولات خاتون؛ ${product.subcategoryName}.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.description ?? `${product.name} از محصولات ${product.categoryName} خاتون`,
      locale: "fa_IR",
      type: "website",
      ...(product.imageUrl ? { images: [{ url: product.imageUrl, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await loadProduct(slug);
  if (result.status === "not-found") notFound();

  if (result.status === "unavailable") {
    return (
      <main className="product-detail product-detail-state">
        <div className="product-detail-message" role="alert">
          <span className="eyebrow">کاتالوگ خاتون</span>
          <h1>اطلاعات محصول در دسترس نیست</h1>
          <p>ارتباط با فروشگاه برقرار نشد. می‌توانی به فهرست محصولات برگردی و بعداً دوباره تلاش کنی.</p>
          <Link className="listing-retry" href="/products">بازگشت به محصولات</Link>
        </div>
      </main>
    );
  }

  const { product } = result;
  let related: Product[] = [];
  let relatedUnavailable = false;
  try {
    const sameCategory = await apiGet(
      `/products?categorySlug=${encodeURIComponent(product.categorySlug)}&pageSize=5`,
      productsSchema,
    );
    related = sameCategory.filter((item) => item.slug !== product.slug).slice(0, 4);
  } catch (cause) {
    console.error("Could not load related products", cause);
    relatedUnavailable = true;
  }

  const details = [
    ["مواد تشکیل‌دهنده", product.ingredients],
    ["آلرژن‌ها", product.allergens],
    ["روش نگهداری", product.storageInstructions],
    ["روش مصرف", product.usageInstructions],
    ["مدت نگهداری", product.shelfLife],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <main className="product-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description ?? undefined,
            category: product.categoryName,
            image: product.imageUrl ?? undefined,
            sku: product.slug,
            brand: { "@type": "Brand", name: "خاتون" },
            ...(product.priceToman !== null
              ? {
                  offers: {
                    "@type": "Offer",
                    priceCurrency: "IRR",
                    price: product.priceToman * 10,
                  },
                }
              : {}),
          }),
        }}
      />
      <nav className="listing-breadcrumb product-detail-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/categories/${product.categorySlug}`}>{product.categoryName}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail-grid">
        <div className="product-detail-art" style={{ "--tone": product.tone } as CSSProperties}>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="product-detail-image"
              fetchPriority="high"
              decoding="async"
            />
          ) : (
            <div className="product-detail-placeholder" role="img" aria-label={`تصویر ${product.name} ثبت نشده است`}>
              <span aria-hidden="true">{product.symbol}</span>
              <strong>{product.name}</strong>
              <small>تصویری برای این محصول ثبت نشده است</small>
            </div>
          )}
        </div>

        <section className="product-detail-summary" aria-labelledby="product-name">
          <p className="product-detail-category">{product.categoryName} / {product.subcategoryName}</p>
          <h1 id="product-name">{product.name}</h1>
          {product.description && <p className="product-detail-description">{product.description}</p>}
          {product.weight && (
            <p className="product-detail-weight"><span>وزن</span><strong>{product.weight}</strong></p>
          )}

          <div className="product-detail-pricing">
            <span>قیمت</span>
            <strong className="detail-price">
              {product.priceToman === null ? "ثبت نشده" : `${product.priceToman.toLocaleString("fa-IR")} تومان`}
            </strong>
          </div>
          <ProductPurchase slug={product.slug} name={product.name} priceToman={product.priceToman} />

          {details.length > 0 && (
            <section className="product-information" aria-labelledby="product-information-title">
              <h2 id="product-information-title">اطلاعات محصول</h2>
              <dl className="product-details">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </section>
      </div>

      {(related.length > 0 || relatedUnavailable) && (
        <section className="related-products" aria-labelledby="related-products-title">
          <div className="section-head">
            <div>
              <span className="eyebrow">از دستهٔ {product.categoryName}</span>
              <h2 id="related-products-title">محصولات مرتبط</h2>
            </div>
            <Link href={`/categories/${product.categorySlug}`}>دیدن دسته</Link>
          </div>
          {relatedUnavailable ? (
            <p className="product-related-status" role="status">محصولات مرتبط فعلاً در دسترس نیستند.</p>
          ) : (
            <div className="products">
              {related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
