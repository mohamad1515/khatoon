import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";

const pageSize = 12;
const toman = (price: number) => `${price.toLocaleString("fa-IR")} تومان`;

export const metadata: Metadata = {
  title: "همهٔ محصولات",
  description: "مشاهدهٔ همهٔ محصولات کاتالوگ خاتون، با صفحه‌بندی و دسته‌بندی دقیق.",
  alternates: { canonical: "/products" },
};

function getPaginationItems(currentPage: number, totalPages: number) {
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

function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product">
      <Link
        className="product-art food-product-art"
        href={`/products/${product.slug}`}
        style={{ "--tone": product.tone } as CSSProperties}
        aria-label={`مشاهدهٔ ${product.name}`}
      >
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="catalog-product-image" loading="lazy" />
        ) : (
          <div className="food-pack" role="img" aria-label={`تصویر بسته‌بندی ${product.name}`}>
            <div className="pack-top" />
            <b>{product.symbol}</b>
            <strong>خاتون</strong>
            <span>{product.name}</span>
          </div>
        )}
      </Link>
      <div className="product-meta">
        <span>{product.subcategoryName}</span>
        {product.weight && <span className="weight">{product.weight}</span>}
      </div>
      <h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>
      {product.description && <p className="product-description">{product.description}</p>}
      <p className="listing-product-price">
        {product.priceToman === null ? "قیمت ثبت نشده" : toman(product.priceToman)}
      </p>
    </article>
  );
}

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = pageParam === undefined ? 1 : Number(pageParam);
  if (!Number.isSafeInteger(page) || page < 1) redirect("/products");

  const [products, productCount] = await Promise.all([
    apiGet(`/products?page=${page}&pageSize=${pageSize}`, productsSchema),
    apiGet("/products/count", z.number().int().nonnegative()),
  ]);
  const totalPages = Math.ceil(productCount / pageSize);

  if (page > Math.max(totalPages, 1)) {
    redirect(totalPages > 1 ? `/products?page=${totalPages}` : "/products");
  }

  const firstProduct = productCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastProduct = Math.min(page * pageSize, productCount);
  const paginationItems = getPaginationItems(page, totalPages);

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
            <Link href={page === 2 ? "/products" : `/products?page=${page - 1}`} rel="prev">
              <span aria-hidden="true">→</span> صفحهٔ قبل
            </Link>
          )}
          {paginationItems.map((item, index) => item === "ellipsis" ? (
            <span className="pagination-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">…</span>
          ) : (
            <Link
              key={item}
              href={item === 1 ? "/products" : `/products?page=${item}`}
              aria-label={`صفحهٔ ${item.toLocaleString("fa-IR")}`}
              aria-current={item === page ? "page" : undefined}
            >
              {item.toLocaleString("fa-IR")}
            </Link>
          ))}
          {page < totalPages && (
            <Link href={`/products?page=${page + 1}`} rel="next">
              صفحهٔ بعد <span aria-hidden="true">←</span>
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
