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

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string; sort?: string; q?: string }>;
}) {
  const { slug } = await params;
  const { subcategory: subcategoryParam, sort: sortParam, q: qParam } = await searchParams;
  const category = await getCategory(slug);
  if (!category) notFound();
  const subcategory = category.subcategories.find((item) => item.slug === subcategoryParam);
  const sort = ["featured", "name", "price-asc", "price-desc"].includes(sortParam ?? "")
    ? sortParam ?? "featured"
    : "featured";
  const q = qParam?.trim().slice(0, 160) ?? "";

  let products: Product[] = [];
  try {
    const params = new URLSearchParams({
      categorySlug: category.slug,
      sort,
      pageSize: "100",
    });
    if (subcategory) params.set("subcategorySlug", subcategory.slug);
    if (q) params.set("q", q);
    products = await apiGet(`/products?${params.toString()}`, productsSchema);
  } catch {
    products = [];
  }

  return (
    <main className="product-detail">
      <nav className="listing-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{category.name}</span>
      </nav>
      <header className="all-products-heading">
        <span className="eyebrow">دسته‌بندی خاتون</span>
        <h1>{category.name}</h1>
        {subcategory && <p>زیرمجموعهٔ {subcategory.name}</p>}
      </header>

      <form className="listing-sort category-listing-tools" method="get" aria-label="فیلتر دسته‌بندی">
        <label htmlFor="category-search">جستجو</label>
        <input id="category-search" name="q" type="search" defaultValue={q} maxLength={160} placeholder="نام یا ویژگی محصول" />
        {category.subcategories.length > 0 && (
          <>
          <label htmlFor="category-subcategory">زیرمجموعه</label>
          <select id="category-subcategory" name="subcategory" defaultValue={subcategory?.slug ?? ""}>
            <option value="">همهٔ زیرمجموعه‌ها</option>
            {category.subcategories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
          </>
        )}
          <label htmlFor="category-sort">مرتب‌سازی</label>
          <select id="category-sort" name="sort" defaultValue={sort}>
            <option value="featured">پیش‌فرض</option>
            <option value="name">نام محصول</option>
            <option value="price-asc">ارزان‌ترین</option>
            <option value="price-desc">گران‌ترین</option>
          </select>
          <button type="submit" className="admin-secondary">اعمال</button>
      </form>
      {q && (
        <Link className="clear-filters" href={`/categories/${category.slug}${subcategory ? `?subcategory=${subcategory.slug}` : ""}`}>
          پاک‌کردن جستجو
        </Link>
      )}

      {products.length > 0 ? (
        <div className="products all-products-grid" aria-label={`محصولات ${category.name}`}>
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      ) : (
        <div className="empty-wishlist" role="status">
          <p>محصولی مطابق این دسته یا زیرمجموعه یافت نشد.</p>
          <Link className="primary" href={`/categories/${category.slug}`}>پاک‌کردن فیلترها</Link>
        </div>
      )}
    </main>
  );
}
