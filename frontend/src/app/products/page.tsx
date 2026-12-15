import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ProductCard } from "@/components/product-card";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type CatalogCategory } from "@/lib/products";

const pageSize = 12;
const sortOptions = ["featured", "name", "price-asc", "price-desc"] as const;
type ProductSort = (typeof sortOptions)[number];
type ListingQuery = {
  page?: number;
  q?: string;
  sort?: ProductSort;
  categorySlug?: string;
  subcategorySlug?: string;
};
type SearchParam = string | string[] | undefined;

export const metadata: Metadata = {
  title: "همهٔ محصولات",
  description: "مشاهدهٔ محصولات واقعی کاتالوگ خاتون، همراه با جستجو، فیلتر و مرتب‌سازی.",
  alternates: { canonical: "/products" },
};

function firstValue(value: SearchParam): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function isProductSort(value: string | undefined): value is ProductSort {
  return sortOptions.some((option) => option === value);
}

function productsUrl({ page, q, sort, categorySlug, subcategorySlug }: ListingQuery): string {
  const params = new URLSearchParams();
  if (page && page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  if (sort && sort !== "featured") params.set("sort", sort);
  if (categorySlug) params.set("categorySlug", categorySlug);
  if (subcategorySlug) params.set("subcategorySlug", subcategorySlug);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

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
  searchParams: Promise<{
    page?: SearchParam;
    sort?: SearchParam;
    q?: SearchParam;
    categorySlug?: SearchParam;
    subcategorySlug?: SearchParam;
  }>;
}) {
  const query = await searchParams;
  const pageParam = firstValue(query.page);
  const page = pageParam === undefined ? 1 : Number(pageParam);
  const sortParam = firstValue(query.sort);
  const sort = isProductSort(sortParam) ? sortParam : "featured";
  const q = firstValue(query.q)?.trim().slice(0, 160) ?? "";
  const requestedCategorySlug = firstValue(query.categorySlug);
  const requestedSubcategorySlug = firstValue(query.subcategorySlug);

  let categories: CatalogCategory[] = [];
  let categoriesUnavailable = false;
  try {
    categories = await apiGet("/categories", categoriesSchema);
  } catch (cause) {
    console.error("Could not load product listing categories", cause);
    categoriesUnavailable = true;
  }

  const requestedSubcategory = categories
    .flatMap((category) => category.subcategories)
    .find((subcategory) => subcategory.slug === requestedSubcategorySlug);
  const selectedCategory = categories.find((category) => category.slug === requestedCategorySlug)
    ?? categories.find((category) => category.slug === requestedSubcategory?.categorySlug);
  const selectedSubcategory = selectedCategory?.subcategories.find(
    (subcategory) => subcategory.slug === requestedSubcategorySlug,
  );

  if (!categoriesUnavailable) {
    if (requestedCategorySlug && !categories.some((category) => category.slug === requestedCategorySlug) && !requestedSubcategory) {
      redirect(productsUrl({ q, sort }));
    }
    if (requestedSubcategorySlug && !selectedSubcategory) {
      redirect(productsUrl({ q, sort, categorySlug: selectedCategory?.slug }));
    }
    if (
      requestedCategorySlug
      && selectedCategory
      && selectedCategory.slug !== requestedCategorySlug
      && selectedSubcategory
    ) {
      redirect(productsUrl({ q, sort, categorySlug: selectedCategory.slug, subcategorySlug: selectedSubcategory.slug }));
    }
  }

  const categorySlug = categoriesUnavailable ? requestedCategorySlug : selectedCategory?.slug;
  const subcategorySlug = categoriesUnavailable ? requestedSubcategorySlug : selectedSubcategory?.slug;
  const listingQuery: ListingQuery = { q, sort, categorySlug, subcategorySlug };
  if (!Number.isSafeInteger(page) || page < 1) {
    redirect(productsUrl(listingQuery));
  }

  const catalogParams = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sort,
  });
  if (q) catalogParams.set("q", q);
  if (categorySlug) catalogParams.set("categorySlug", categorySlug);
  if (subcategorySlug) catalogParams.set("subcategorySlug", subcategorySlug);

  const countParams = new URLSearchParams();
  if (q) countParams.set("q", q);
  if (categorySlug) countParams.set("categorySlug", categorySlug);
  if (subcategorySlug) countParams.set("subcategorySlug", subcategorySlug);

  const [productsResult, countResult] = await Promise.allSettled([
    apiGet(`/products?${catalogParams.toString()}`, productsSchema),
    apiGet(`/products/count${countParams.size ? `?${countParams.toString()}` : ""}`, z.number().int().nonnegative()),
  ]);
  const products = productsResult.status === "fulfilled" ? productsResult.value : null;
  const productCount = countResult.status === "fulfilled" ? countResult.value : null;

  if (productsResult.status === "rejected") {
    console.error("Could not load product listing", productsResult.reason);
  }
  if (countResult.status === "rejected") {
    console.error("Could not count product listing results", countResult.reason);
  }

  const totalPages = productCount === null ? null : Math.ceil(productCount / pageSize);
  if (totalPages !== null && (!Number.isSafeInteger(page) || page < 1 || page > Math.max(totalPages, 1))) {
    redirect(productsUrl({ ...listingQuery, page: page > totalPages ? totalPages : undefined }));
  }

  const firstProduct = productCount === null || productCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastProduct = productCount === null ? 0 : Math.min(page * pageSize, productCount);
  const paginationItems = totalPages && totalPages > 1 ? getPaginationItems(page, totalPages) : [];
  const hasActiveFilters = Boolean(q || categorySlug || subcategorySlug || sort !== "featured");

  return (
    <main className="all-products-page">
      <nav className="listing-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">همهٔ محصولات</span>
      </nav>

      <header className="all-products-heading">
        <span className="eyebrow">از کاتالوگ خاتون</span>
        <h1>محصولات خاتون</h1>
        <p>ادویه‌ها و چاشنی‌های واقعی فروشگاه را پیدا کن و بر اساس نیازت مرتب کن.</p>
        {productCount !== null && (
          <span className="listing-result-count" role="status">
            نمایش {firstProduct.toLocaleString("fa-IR")} تا {lastProduct.toLocaleString("fa-IR")} از {productCount.toLocaleString("fa-IR")} محصول
          </span>
        )}
      </header>

      <section className="listing-controls" aria-label="جستجو و فیلتر محصولات">
        <form className="listing-search-form" action="/products" method="get" role="search">
          <label htmlFor="product-search">جستجو در محصولات</label>
          <div className="listing-search-input">
            <input
              id="product-search"
              name="q"
              type="search"
              defaultValue={q}
              maxLength={160}
              placeholder="نام یا ویژگی محصول"
            />
            <button type="submit">جستجو</button>
          </div>
          {sort !== "featured" && <input type="hidden" name="sort" value={sort} />}
          {categorySlug && <input type="hidden" name="categorySlug" value={categorySlug} />}
          {subcategorySlug && <input type="hidden" name="subcategorySlug" value={subcategorySlug} />}
        </form>

        <form className="listing-sort" action="/products" method="get" aria-label="مرتب‌سازی محصولات">
          <label htmlFor="product-sort">مرتب‌سازی بر اساس</label>
          <select id="product-sort" name="sort" defaultValue={sort}>
            <option value="featured">پیشنهاد خاتون</option>
            <option value="name">نام محصول</option>
            <option value="price-asc">ارزان‌ترین</option>
            <option value="price-desc">گران‌ترین</option>
          </select>
          {q && <input type="hidden" name="q" value={q} />}
          {categorySlug && <input type="hidden" name="categorySlug" value={categorySlug} />}
          {subcategorySlug && <input type="hidden" name="subcategorySlug" value={subcategorySlug} />}
          <button type="submit">اعمال</button>
        </form>

        <div className="listing-filter-group">
          <h2>دسته‌بندی‌ها</h2>
          {categoriesUnavailable ? (
            <p className="listing-inline-message" role="status">دسته‌بندی‌ها موقتاً در دسترس نیستند؛ می‌توانی همچنان محصولات را جستجو کنی.</p>
          ) : (
            <nav className="listing-filter-chips" aria-label="فیلتر براساس دسته‌بندی">
              <Link
                href={productsUrl({ q, sort })}
                aria-current={!categorySlug ? "page" : undefined}
              >
                همهٔ محصولات
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={productsUrl({ q, sort, categorySlug: category.slug })}
                  aria-current={categorySlug === category.slug ? "page" : undefined}
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {selectedCategory && selectedCategory.subcategories.length > 0 && (
          <div className="listing-filter-group listing-subcategory-group">
            <h2>زیرمجموعهٔ {selectedCategory.name}</h2>
            <nav className="listing-filter-chips" aria-label={`فیلتر براساس زیرمجموعهٔ ${selectedCategory.name}`}>
              <Link
                href={productsUrl({ ...listingQuery, subcategorySlug: undefined })}
                aria-current={!subcategorySlug ? "page" : undefined}
              >
                همهٔ {selectedCategory.name}
              </Link>
              {selectedCategory.subcategories.map((subcategory) => (
                <Link
                  key={subcategory.slug}
                  href={productsUrl({ ...listingQuery, subcategorySlug: subcategory.slug })}
                  aria-current={subcategorySlug === subcategory.slug ? "page" : undefined}
                >
                  {subcategory.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </section>

      {hasActiveFilters && (
        <Link className="clear-filters" href="/products">
          پاک‌کردن همهٔ فیلترها
        </Link>
      )}

      {products === null ? (
        <div className="listing-error" role="alert">
          <h2>محصولات بارگیری نشدند</h2>
          <p>ارتباط با سرویس فروشگاه برقرار نشد. کمی بعد دوباره تلاش کن.</p>
          <Link className="listing-retry" href={productsUrl({ ...listingQuery, page })}>تلاش دوباره</Link>
        </div>
      ) : (
        <>
          {productCount === null && (
            <p className="listing-inline-message listing-count-warning" role="status">
              تعداد کل محصولات دریافت نشد؛ فهرست نمایش داده می‌شود اما صفحه‌بندی موقتاً در دسترس نیست.
            </p>
          )}
          {products.length > 0 ? (
            <section className="products all-products-grid" aria-label="فهرست محصولات">
              {products.map((product) => <ProductCard key={product.slug} product={product} />)}
            </section>
          ) : (
            <div className="empty-results" role="status">
              <h2>محصولی پیدا نشد</h2>
              <p>فیلترها را تغییر بده یا عبارت جستجو را کوتاه‌تر کن.</p>
              <Link className="listing-retry" href="/products">نمایش همهٔ محصولات</Link>
            </div>
          )}

          {paginationItems.length > 0 && (
            <nav className="listing-pagination" aria-label="صفحه‌بندی محصولات">
              {page > 1 && (
                <Link href={productsUrl({ ...listingQuery, page: page - 1 })} rel="prev">
                  <span aria-hidden="true">→</span> صفحهٔ قبل
                </Link>
              )}
              {paginationItems.map((item, index) => item === "ellipsis" ? (
                <span className="pagination-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">…</span>
              ) : (
                <Link
                  key={item}
                  href={productsUrl({ ...listingQuery, page: item })}
                  aria-label={`صفحهٔ ${item.toLocaleString("fa-IR")}`}
                  aria-current={item === page ? "page" : undefined}
                >
                  {item.toLocaleString("fa-IR")}
                </Link>
              ))}
              {totalPages !== null && page < totalPages && (
                <Link href={productsUrl({ ...listingQuery, page: page + 1 })} rel="next">
                  صفحهٔ بعد <span aria-hidden="true">←</span>
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </main>
  );
}
