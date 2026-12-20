import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { defaultOpenGraph, defaultTwitter } from "@/lib/seo";
import { apiGet } from "@/lib/api";
import { productsSchema, type Product } from "@/lib/products";
import { ProductPurchase } from "./product-purchase";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductTabs, type TabItem } from "@/components/product/product-tabs";
import { ProductReviews } from "@/components/product/product-reviews";
import { ProductQuestions } from "@/components/product/product-questions";
import { productReviewsResponseSchema, productQuestionsResponseSchema, type ProductReviewsResponse, type ProductQuestionsResponse } from "@khatoon/shared";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Price } from "@/components/ui/price";
import { Icon } from "@/components/icons";

async function getProduct(slug: string): Promise<Product | null> {
  try {
    return await apiGet(`/products/${encodeURIComponent(slug)}`, productsSchema.element);
  } catch {
    return null;
  }
}

const emptyReviews: ProductReviewsResponse = { reviews: [], summary: { count: 0, averageRating: null } };
const emptyQuestions: ProductQuestionsResponse = { questions: [], summary: { count: 0, answeredCount: 0 } };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "محصول پیدا نشد", robots: { index: false, follow: false } };

  const description = product.description ?? `${product.name} در کاتالوگ محصولات خانگی خاتون؛ ${product.subcategoryName}.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      ...defaultOpenGraph,
      title: product.name,
      description,
      url: `/products/${product.slug}`,
      ...(product.imageUrl ? { images: [{ url: product.imageUrl, alt: product.name }] } : {}),
    },
    twitter: {
      ...defaultTwitter,
      title: product.name,
      description,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  let related: Product[] = [];
  try {
    const sameCategory = await apiGet(`/products?categorySlug=${encodeURIComponent(product.categorySlug)}&pageSize=5`, productsSchema);
    related = sameCategory.filter((item) => item.slug !== product.slug).slice(0, 4);
  } catch {
    related = [];
  }

  let reviewsData: ProductReviewsResponse = emptyReviews;
  let reviewsUnavailable = false;
  try {
    reviewsData = await apiGet(`/products/${encodeURIComponent(product.slug)}/reviews`, productReviewsResponseSchema);
  } catch {
    reviewsUnavailable = true;
  }

  let questionsData: ProductQuestionsResponse = emptyQuestions;
  let questionsUnavailable = false;
  try {
    questionsData = await apiGet(`/products/${encodeURIComponent(product.slug)}/questions`, productQuestionsResponseSchema);
  } catch {
    questionsUnavailable = true;
  }

  const specs = [
    ["وزن", product.weight],
    ["مواد تشکیل‌دهنده", product.ingredients],
    ["آلرژن‌ها", product.allergens],
    ["مدت نگهداری", product.shelfLife],
    ["روش نگهداری", product.storageInstructions],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  const tabs: TabItem[] = [];
  if (product.description || product.usageInstructions) {
    tabs.push({
      id: "about",
      label: "توضیحات",
      content: (
        <div className="prose">
          {product.description && <p>{product.description}</p>}
          {product.usageInstructions && <><h3>روش مصرف</h3><p>{product.usageInstructions}</p></>}
        </div>
      ),
    });
  }
  if (specs.length > 0) {
    tabs.push({
      id: "specs",
      label: "مشخصات",
      content: (
        <dl className="spec-list">
          {specs.map(([label, value]) => (<div key={label}><dt>{label}</dt><dd>{value}</dd></div>))}
        </dl>
      ),
    });
  }

  tabs.push({
    id: "reviews",
    label: reviewsData.summary.count > 0 ? `نظرات (${reviewsData.summary.count.toLocaleString("fa-IR")})` : "نظرات",
    content: (
      <ProductReviews
        productSlug={product.slug}
        productName={product.name}
        initialData={reviewsData}
        unavailable={reviewsUnavailable}
      />
    ),
  });

  tabs.push({
    id: "questions",
    label: questionsData.summary.count > 0 ? `پرسش و پاسخ (${questionsData.summary.count.toLocaleString("fa-IR")})` : "پرسش و پاسخ",
    content: (
      <ProductQuestions
        productSlug={product.slug}
        productName={product.name}
        initialData={questionsData}
        unavailable={questionsUnavailable}
      />
    ),
  });

  return (
    <div className="page container">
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
              ? { offers: { "@type": "Offer", priceCurrency: "IRR", price: product.priceToman * 10, availability: "https://schema.org/InStock" } }
              : {}),
          }),
        }}
      />
      <Breadcrumb items={[
        { label: "خانه", href: "/" },
        { label: "محصولات", href: "/products" },
        { label: product.categoryName, href: `/categories/${product.categorySlug}` },
        { label: product.name },
      ]} />

      <div className="pdp">
        <ProductGallery name={product.name} images={product.imageUrl ? [product.imageUrl] : []} tone={product.tone} symbol={product.symbol} />
        <section className="pdp-info" aria-labelledby="product-title">
          <Link className="badge" href={`/categories/${product.categorySlug}?subcategory=${product.subcategorySlug}`}>
            {product.categoryName} / {product.subcategoryName}
          </Link>
          <h1 id="product-title">{product.name}</h1>
          {product.weight && <p className="muted">وزن: {product.weight}</p>}
          <div className="pdp-price"><Price value={product.priceToman} size="lg" /></div>
          {product.description && <p className="pdp-lead">{product.description}</p>}
          <ProductPurchase product={product} />
          <ul className="pdp-notes">
            <li><Icon name="shield" size={20} /> محصول منتخب خاتون</li>
            <li><Icon name="truck" size={20} /> هزینهٔ ارسال در مرحلهٔ تکمیل خرید محاسبه می‌شود</li>
          </ul>
        </section>
      </div>

      {tabs.length > 0 && <section className="pdp-tabs"><ProductTabs tabs={tabs} /></section>}

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <div className="section-head">
            <div><span className="eyebrow">محصولات مرتبط</span><h2 id="related-title">از همین دسته</h2></div>
            <Link className="link-arrow" href={`/categories/${product.categorySlug}`}>دیدن دسته <Icon name="arrow-left" size={16} /></Link>
          </div>
          <div className="product-grid product-grid--4">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
        </section>
      )}
    </div>
  );
}
