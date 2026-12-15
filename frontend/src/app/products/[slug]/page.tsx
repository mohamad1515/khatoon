import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { apiGet } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";
import { ProductPurchase } from "./product-purchase";
import { ProductCard } from "@/components/product-card";

const toman = (price: number) => `${price.toLocaleString("fa-IR")} تومان`;

async function getProduct(slug: string): Promise<Product | null> {
  try {
    return await apiGet(`/products/${encodeURIComponent(slug)}`, productsSchema.element);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "محصول پیدا نشد", robots: { index: false, follow: false } };

  return {
    title: product.name,
    description: product.description ?? `${product.name} در کاتالوگ محصولات خانگی خاتون؛ ${product.subcategoryName}.`,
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

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  let related: Product[] = [];
  try {
    const sameCategory = await apiGet(
      `/products?categorySlug=${encodeURIComponent(product.categorySlug)}&pageSize=5`,
      productsSchema,
    );
    related = sameCategory.filter((item) => item.slug !== product.slug).slice(0, 4);
  } catch {
    related = [];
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
                    availability: "https://schema.org/InStock",
                  },
                }
              : {}),
          }),
        }}
      />
      <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
      <div className="product-detail-grid">
        <div className="product-detail-art" style={{ "--tone": product.tone } as CSSProperties}>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} className="product-detail-image" />
          ) : (
            <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
              <div className="pack-top" />
              <b>{product.symbol}</b>
              <strong>خاتون</strong>
              <span>{product.name}</span>
            </div>
          )}
        </div>
        <section>
          <span className="eyebrow">{product.categoryName} / {product.subcategoryName}</span>
          <h1>{product.name}</h1>
          {product.description && <p>{product.description}</p>}
          {product.weight && <p><strong>وزن:</strong> {product.weight}</p>}
          <p className="detail-price">{product.priceToman === null ? "قیمت ثبت نشده" : toman(product.priceToman)}</p>
          {details.length > 0 && (
            <dl className="product-details">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <ProductPurchase slug={product.slug} name={product.name} priceToman={product.priceToman} />
        </section>
      </div>
      {related.length > 0 && (
        <section className="related-products">
          <div className="section-head">
            <div>
              <span className="eyebrow">محصولات مرتبط</span>
              <h2>از همین <em>دسته</em></h2>
            </div>
            <Link href={`/categories/${product.categorySlug}`}>دیدن دسته</Link>
          </div>
          <div className="products">
            {related.map((item) => <ProductCard key={item.slug} product={item} />)}
          </div>
        </section>
      )}
    </main>
  );
}
