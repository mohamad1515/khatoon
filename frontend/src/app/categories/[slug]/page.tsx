import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type Product } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { PageState } from "@/components/page-state";

async function getCategory(slug: string) {
  const categories = await apiGet("/categories", categoriesSchema);
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  let category;
  try {
    category = await getCategory(slug);
  } catch {
    return { title: "دسته در دسترس نیست", robots: { index: false, follow: false } };
  }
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
  let category;
  try {
    category = await getCategory(slug);
  } catch {
    return (
      <main className="product-detail">
        <h1>دسته‌بندی در دسترس نیست</h1>
        <PageState
          kind="error"
          title="دریافت دسته‌بندی ناموفق بود"
          description="اتصال سرویس را بررسی کن و دوباره تلاش کن."
        >
          <a className="admin-secondary" href={`/categories/${encodeURIComponent(slug)}`}>تلاش دوباره</a>
          <Link className="primary" href="/products">دیدن همهٔ محصولات</Link>
        </PageState>
      </main>
    );
  }
  if (!category) notFound();
  const subcategory = category.subcategories.find((item) => item.slug === subcategoryParam);
  const sort = ["featured", "name", "price-asc", "price-desc"].includes(sortParam ?? "")
    ? sortParam ?? "featured"
    : "featured";
  const q = qParam?.trim().slice(0, 160) ?? "";

  let products: Product[] = [];
  let productsError = false;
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
    productsError = true;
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

      {productsError ? (
        <PageState
          kind="error"
          title="محصولات این دسته در دسترس نیستند"
          description="اطلاعات دسته‌بندی دریافت شد، اما دریافت محصولات ناموفق بود."
        >
          <a className="admin-secondary" href={`/categories/${encodeURIComponent(category.slug)}`}>تلاش دوباره</a>
          <Link className="primary" href="/products">دیدن همهٔ محصولات</Link>
        </PageState>
      ) : products.length > 0 ? (
        <div className="products all-products-grid" aria-label={`محصولات ${category.name}`}>
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      ) : (
        <PageState
          kind="empty"
          title="محصولی پیدا نشد"
          description="در این دسته یا زیرمجموعه، محصولی مطابق جستجو و فیلترها وجود ندارد."
        >
          <Link className="primary" href={`/categories/${category.slug}`}>پاک‌کردن فیلترها</Link>
        </PageState>
      )}
    </main>
  );
}
