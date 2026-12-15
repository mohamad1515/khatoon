import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { productsSchema } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

const pageSize = 12;

export const metadata: Metadata = {
  title: "همهٔ محصولات",
  description: "مشاهدهٔ همهٔ محصولات کاتالوگ خاتون، با صفحه‌بندی و دسته‌بندی دقیق.",
  alternates: { canonical: "/products" },
};

function getPaginationItems(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  const pages = new Set([1, totalPages]);
  for (let page = Math.max(2, currentPage - 1); page <= Math.min(totalPages - 1, currentPage + 1); page += 1) {
    pages.add(page);
  }

  const sortedPages = Array.from(pages).sort((a, b) => a - b);
  return sortedPages.flatMap((page, index) => {
    const previousPage = sortedPages[index - 1];
    return previousPage && page - previousPage > 1 ? ["ellipsis", page] : [page];
  });
}

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; sort?: string; q?: string }>;
}) {
  const { page: pageParam, sort: sortParam, q: qParam } = await searchParams;
  const page = pageParam === undefined ? 1 : Number(pageParam);
  if (!Number.isSafeInteger(page) || page < 1) redirect("/products");
  const sort = ["featured", "name", "price-asc", "price-desc"].includes(sortParam ?? "")
    ? sortParam ?? "featured"
    : "featured";
  const q = qParam?.trim().slice(0, 160) ?? "";
  const catalogParams = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sort,
  });
  if (q) catalogParams.set("q", q);
  const countParams = new URLSearchParams();
  if (q) countParams.set("q", q);

  const [products, productCount] = await Promise.all([
    apiGet(`/products?${catalogParams.toString()}`, productsSchema),
    apiGet(`/products/count${countParams.toString() ? `?${countParams.toString()}` : ""}`, z.number().int().nonnegative()),
  ]);
  const totalPages = Math.ceil(productCount / pageSize);

  if (page > Math.max(totalPages, 1)) {
    redirect(totalPages > 1 ? `/products?page=${totalPages}` : "/products");
  }

  const firstProduct = productCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastProduct = Math.min(page * pageSize, productCount);
  const paginationItems = getPaginationItems(page, totalPages);
  const pageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    if (targetPage > 1) params.set("page", String(targetPage));
    if (sort !== "featured") params.set("sort", sort);
    if (q) params.set("q", q);
    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <main className="all-products-page">
      <nav className="listing-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">همهٔ محصولات</span>
      </nav>
      <header className="all-products-heading">
        <span className="eyebrow">از کاتالوگ خاتون</span>
        <h1>همهٔ محصولات</h1>
        <p>انتخابی از ادویه‌ها، سبزیجات خشک و محصولات کاتالوگ خاتون.</p>
        <span className="listing-result-count" role="status">
          نمایش {firstProduct.toLocaleString("fa-IR")} تا {lastProduct.toLocaleString("fa-IR")} از {productCount.toLocaleString("fa-IR")} محصول
        </span>
      </header>
      <form className="listing-sort" method="get" aria-label="مرتب‌سازی محصولات">
        <label htmlFor="product-search">جستجو</label>
        <input id="product-search" name="q" type="search" defaultValue={q} maxLength={160} placeholder="نام یا ویژگی محصول" />
        <label htmlFor="product-sort">مرتب‌سازی</label>
        <select id="product-sort" name="sort" defaultValue={sort}>
          <option value="featured">پیش‌فرض</option>
          <option value="name">نام محصول</option>
          <option value="price-asc">ارزان‌ترین</option>
          <option value="price-desc">گران‌ترین</option>
        </select>
        <button type="submit" className="admin-secondary">اعمال مرتب‌سازی</button>
      </form>
      {q && (
        <Link className="clear-filters" href="/products">پاک‌کردن جستجو</Link>
      )}

      {products.length > 0 ? (
        <section className="products all-products-grid" aria-label="فهرست محصولات">
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </section>
      ) : (
        <p className="empty-results" role="status">هنوز محصولی برای نمایش در کاتالوگ ثبت نشده است.</p>
      )}

      {totalPages > 1 && (
        <nav className="listing-pagination" aria-label="صفحه‌بندی محصولات">
          {page > 1 && (
            <Link href={pageUrl(page - 1)} rel="prev">
              <span aria-hidden="true">→</span> صفحهٔ قبل
            </Link>
          )}
          {paginationItems.map((item, index) => item === "ellipsis" ? (
            <span className="pagination-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">…</span>
          ) : (
            <Link
              key={item}
              href={pageUrl(item)}
              aria-label={`صفحهٔ ${item.toLocaleString("fa-IR")}`}
              aria-current={item === page ? "page" : undefined}
            >
              {item.toLocaleString("fa-IR")}
            </Link>
          ))}
          {page < totalPages && (
            <Link href={pageUrl(page + 1)} rel="next">
              صفحهٔ بعد <span aria-hidden="true">←</span>
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
