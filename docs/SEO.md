# SEO

## متغیر محیطی
نشانی پایهٔ سایت از `NEXT_PUBLIC_SITE_URL` خوانده می‌شود (پیش‌فرض توسعه: `http://localhost:3000`). `metadataBase`، canonical، OpenGraph، `sitemap.xml` و `robots.txt` همه از همین مقدار استفاده می‌کنند؛ بنابراین در محیط واقعی باید روی دامنهٔ نهایی تنظیم شود.

## متادیتا
- متادیتای ریشه در `frontend/src/app/layout.tsx`: عنوان قالب‌دار، توضیحات، `metadataBase`، OpenGraph و Twitter Card
- بازنویسی در صفحهٔ محصول (`generateMetadata` محصول)، دسته‌بندی و فهرست محصولات با canonical اختصاصی
- `robots: { index: false, follow: false }` برای صفحات خصوصی: حساب کاربری، پنل مدیریت و صفحات احراز هویت

## فایل‌های تولیدی
- `frontend/src/app/robots.ts` → `/robots.txt` (محدودیت صفحات خصوصی و اشاره به sitemap)
- `frontend/src/app/sitemap.ts` → `/sitemap.xml` (خانه، دسته‌بندی‌ها و محصولات)
- `frontend/src/app/manifest.ts` → `/manifest.webmanifest` (نام، توضیحات، رنگ‌ها، زبان فارسی و جهت RTL)

## داده‌های ساختاریافته (JSON-LD)
- صفحهٔ اصلی: `OnlineStore` و `WebSite` (با `SearchAction` برای جستجوی داخلی)
- صفحهٔ محصول: `Product` (به‌همراه `Offer` در صورت ثبت قیمت)
- مسیر صفحه (`Breadcrumb`): `BreadcrumbList` برای همهٔ صفحات دارای مسیر

## بررسی
- `pnpm --filter @khatoon/web typecheck`، `lint` و `build` (تولید `/robots.txt`، `/manifest.webmanifest` و `/sitemap.xml`)
- بدون تنظیم `NEXT_PUBLIC_SITE_URL`، آدرس‌های مطلق روی `localhost` می‌مانند و برای محیط واقعی باید تنظیم شود.
