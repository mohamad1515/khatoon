import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { defaultOpenGraph, defaultTwitter } from "@/lib/seo";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema, type CatalogCategory, type Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { ListingShell } from "@/components/listing/listing-shell";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";

const pageSize = 12;
const sorts = ["featured", "name", "price-asc", "price-desc"];

async function getCategories(): Promise<CatalogCategory[] | null> {
  try {
    return await apiGet("/categories", categoriesSchema);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories())?.find((item) => item.slug === slug);
  if (!category) return { title: "دسته پیدا نشد", robots: { index: false, follow: false } };
  const description = `خرید و مشاهدهٔ محصولات ${category.name} در فروشگاه خانگی خاتون.`;
  return {
    title: category.name,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: { ...defaultOpenGraph, title: category.name, description, url: `/categories/${category.slug}` },
    twitter: { ...defaultTwitter, title: category.name, description },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string; sort?: string; q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const { subcategory: subcategoryParam, sort: sortParam, q: qParam, page: pageParam } = await searchParams;
  const categories = await getCategories();
  const category = categories?.find((item) => item.slug === slug);
  if (!categories || !category) notFound();
  const subcategory = category.subcategories.find((item) => item.slug === subcategoryParam);
  const sort = sorts.includes(sortParam ?? "") ? sortParam ?? "featured" : "featured";
  const q = qParam?.trim().slice(0, 160) ?? "";

  let products: Product[] = [];
  try {
    const query = new URLSearchParams({ categorySlug: category.slug, sort, pageSize: "100" });
    if (subcategory) query.set("subcategorySlug", subcategory.slug);
    if (q) query.set("q", q);
    products = await apiGet(`/products?${query.toString()}`, productsSchema);
  } catch {
    products = [];
  }

  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const requested = Number(pageParam ?? 1);
  const page = Number.isSafeInteger(requested) && requested >= 1 ? Math.min(requested, totalPages) : 1;
  const visible = products.slice((page - 1) * pageSize, page * pageSize);
  const first = products.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, products.length);

  const pageUrl = (target: number) => {
    const params = new URLSearchParams();
    if (subcategory) params.set("subcategory", subcategory.slug);
    if (sort !== "featured") params.set("sort", sort);
    if (q) params.set("q", q);
    if (target > 1) params.set("page", String(target));
    const text = params.toString();
    return `/categories/${category.slug}${text ? `?${text}` : ""}`;
  };

  return (
    <ListingShell
      breadcrumb={[
        { label: "خانه", href: "/" },
        { label: "محصولات", href: "/products" },
        ...(subcategory ? [{ label: category.name, href: `/categories/${category.slug}` }, { label: subcategory.name }] : [{ label: category.name }]),
      ]}
      eyebrow="دسته‌بندی خاتون"
      title={category.name}
      description={subcategory ? `زیرمجموعهٔ ${subcategory.name}` : undefined}
      countText={`نمایش ${formatNumber(first)} تا ${formatNumber(last)} از ${formatNumber(products.length)} محصول`}
      categories={categories}
      basePath={`/categories/${category.slug}`}
      q={q}
      sort={sort}
      activeCategory={category.slug}
      activeSubcategory={subcategory?.slug}
    >
      {visible.length > 0 ? (
        <>
          <div className="product-grid">{visible.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
          <Pagination page={page} totalPages={totalPages} href={pageUrl} />
        </>
      ) : (
        <EmptyState icon="search" title="محصولی پیدا نشد" text="محصولی مطابق این دسته، زیرمجموعه یا جستجو یافت نشد."
          actionHref={`/categories/${category.slug}`} actionLabel="پاک‌کردن فیلترها" />
      )}
    </ListingShell>
  );
}
