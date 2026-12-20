export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { apiGet } from "@/lib/api";
import { categoriesSchema, type CatalogCategory } from "@/lib/products";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const categories = await apiGet("/categories", categoriesSchema).catch((): CatalogCategory[] => []);
  return (
    <>
      <SiteHeader categories={categories} />
      <div id="main-content">
        <AdminNav />
        {children}
      </div>
      <SiteFooter categories={categories} />
    </>
  );
}
