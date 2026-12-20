import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";
import { defaultOpenGraph, defaultTwitter } from "@/lib/seo";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type CatalogCategory } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { ListingShell } from "@/components/listing/listing-shell";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";

const pageSize = 12;
const sorts = ["featured", "name", "price-asc", "price-desc"];

const listDescription = "مشاهدهٔ همهٔ محصولات کاتالوگ خاتون، با صفحه‌بندی و دسته‌بندی دقیق.";

export const metadata: Metadata = {
  title: "همهٔ محصولات",
  description: listDescription,
  alternates: { canonical: "/products" },
  openGraph: { ...defaultOpenGraph, title: "همهٔ محصولات", description: listDescription, url: "/products" },
  twitter: { ...defaultTwitter, title: "همهٔ محصولات", description: listDescription },
};

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; sort?: string; q?: string }>;
}) {
  const { page: pageParam, sort: sortParam, q: qParam } = await searchParams;
  const page = pageParam === undefined ? 1 : Number(pageParam);
  if (!Number.isSafeInteger(page) || page < 1) redirect("/products");
  const sort = sorts.includes(sortParam ?? "") ? sortParam ?? "featured" : "featured";
  const q = qParam?.trim().slice(0, 160) ?? "";
  const catalogParams = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sort });
  if (q) catalogParams.set("q", q);
  const countParams = new URLSearchParams();
  if (q) countParams.set("q", q);

  const [products, productCount, categories] = await Promise.all([
    apiGet(`/products?${catalogParams.toString()}`, productsSchema),
    apiGet(`/products/count${countParams.toString() ? `?${countParams.toString()}` : ""}`, z.number().int().nonnegative()),
    apiGet("/categories", categoriesSchema).catch((): CatalogCategory[] => []),
  ]);
  const totalPages = Math.ceil(productCount / pageSize);
  if (page > Math.max(totalPages, 1)) redirect(totalPages > 1 ? `/products?page=${totalPages}` : "/products");

  const first = productCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, productCount);
  const pageUrl = (target: number) => {
    const params = new URLSearchParams();
    if (target > 1) params.set("page", String(target));
    if (sort !== "featured") params.set("sort", sort);
    if (q) params.set("q", q);
    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <ListingShell
      breadcrumb={[{ label: "خانه", href: "/" }, { label: q ? "جستجو" : "همهٔ محصولات" }]}
      eyebrow={q ? "نتایج جستجو" : "از کاتالوگ خاتون"}
      title={q ? `«${q}»` : "همهٔ محصولات"}
      description={q ? undefined : "انتخابی از ادویه‌ها، سبزیجات خشک و محصولات کاتالوگ خاتون."}
      countText={`نمایش ${formatNumber(first)} تا ${formatNumber(last)} از ${formatNumber(productCount)} محصول`}
      categories={categories}
      basePath="/products"
      q={q}
      sort={sort}
    >
      {products.length > 0 ? (
        <>
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} href={pageUrl} />
        </>
      ) : (
        <EmptyState icon="search" title={q ? "نتیجه‌ای پیدا نشد" : "هنوز محصولی ثبت نشده است"}
          text={q ? "عبارت دیگری را جستجو کن یا فیلترها را پاک کن." : "به‌زودی محصولات تازه به کاتالوگ اضافه می‌شوند."}
          actionHref={q ? "/products" : "/"} actionLabel={q ? "دیدن همهٔ محصولات" : "بازگشت به خانه"} />
      )}
    </ListingShell>
  );
}
