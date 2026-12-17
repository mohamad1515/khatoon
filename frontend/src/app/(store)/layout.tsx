export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { apiGet } from "@/lib/api";
import { categoriesSchema, type CatalogCategory } from "@/lib/products";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const categories = await apiGet("/categories", categoriesSchema).catch((): CatalogCategory[] => []);
  return (
    <>
      <SiteHeader categories={categories} />
      <main id="main-content">{children}</main>
      <SiteFooter categories={categories} />
    </>
  );
}
