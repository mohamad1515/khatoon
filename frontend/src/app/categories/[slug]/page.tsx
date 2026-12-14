import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type Product } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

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
        {products.map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>
    </main>
  );
}
