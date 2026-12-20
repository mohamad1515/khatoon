import type { MetadataRoute } from "next";
import { apiGet } from "@/lib/api";
import { categoriesSchema, productsSchema } from "@/lib/products";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteUrl;
  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
  ];

  try {
    const [categories, products] = await Promise.all([
      apiGet("/categories", categoriesSchema),
      apiGet("/products", productsSchema),
    ]);
    entries.push(
      ...categories.map((category) => ({
        url: `${baseUrl}/categories/${category.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...products.map((product) => ({
        url: `${baseUrl}/products/${product.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    );
  } catch {
    return entries;
  }

  return entries;
}
