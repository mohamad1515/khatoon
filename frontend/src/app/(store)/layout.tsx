export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { publicStoreSettingsSchema, type PublicStoreSettings } from "@khatoon/shared";
import { apiGet } from "@/lib/api";
import { categoriesSchema, type CatalogCategory } from "@/lib/products";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [categories, settings] = await Promise.all([
    apiGet("/categories", categoriesSchema).catch((): CatalogCategory[] => []),
    apiGet("/settings/public", publicStoreSettingsSchema).catch((): PublicStoreSettings | null => null),
  ]);
  return (
    <>
      <AnnouncementBar
        text={settings?.announcementText}
        backgroundColor={settings?.announcementBackgroundColor}
        enabled={settings?.isAnnouncementEnabled ?? true}
      />
      <SiteHeader categories={categories} />
      {settings && !settings.isStoreEnabled && (
        <div className="store-maintenance-notice" role="status">
          <div className="container">
            <strong>فروشگاه موقتاً غیرفعال است.</strong>
            <span>{settings.maintenanceMessage ?? "به‌زودی بازمی‌گردیم."}</span>
          </div>
        </div>
      )}
      <main id="main-content">{children}</main>
      <SiteFooter categories={categories} settings={settings} />
    </>
  );
}
