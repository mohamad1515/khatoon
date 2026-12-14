import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type Product } from "@/lib/products";

async function getCategory(slug: string) {
  try {
    const categories = await apiGet("/categories", categoriesSchema);
    return categories.find((category) => category.slug === slug) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "دسته پیدا نشد", robots: { index: false, follow: false } };
  return {
    title: category.name,
    description: `خرید و مشاهدهٔ محصولات ${category.name} در فروشگاه خانگی خاتون.`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  let products: Product[] = [];
  try {
    products = await apiGet(`/products?categorySlug=${encodeURIComponent(category.slug)}`, productsSchema);
  } catch {
    products = [];
  }

  return (
    <main className="product-detail">
      <Link className="back-link" href="/">← بازگشت به فروشگاه</Link>
      <span className="eyebrow">دسته‌بندی خاتون</span>
      <h1>{category.name}</h1>
      <div className="products">
        {products.map((product) => (
          <article className="product" key={product.slug}>
            <Link href={`/products/${product.slug}`} className="product-art food-product-art" style={{ "--tone": product.tone } as CSSProperties}>
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.imageUrl} alt={product.name} className="catalog-product-image" />
              ) : (
                <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
                  <div className="pack-top" />
                  <b>{product.symbol}</b>
                  <strong>خاتون</strong>
                  <span>{product.name}</span>
                </div>
              )}
            </Link>
            <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
            {product.weight && <p className="weight">{product.weight}</p>}
          </article>
        ))}
      </div>
    </main>
  );
}
