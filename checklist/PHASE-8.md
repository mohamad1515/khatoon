# فاز ۸ — انتشار

## CI/CD
- [x] workflow یکپارچهٔ GitHub Actions (`.github/workflows/ci.yml`) روی push به `main` و `pull_request` برای نصب، typecheck، lint، تست و build
- [x] اسکریپت `pnpm verify` در ریشه برای اجرای محلی typecheck/lint/test
- [x] فایل `.env.example` مطابق متغیرهای مستند
- [ ] استقرار خودکار (CD) با امکان Rollback پس از تعیین زیرساخت
- [ ] جداسازی محیط‌های Development/Staging/Production

## تست جامع
- [x] تست اعتبارسنجی فرم‌ها و Zod Schemaهای مشترک (`packages/shared/test/schemas.test.cjs`)
- [ ] تست‌های E2E با Playwright برای مسیرهای حیاتی (ثبت‌نام، خرید، پرداخت آزمایشی، پنل کاربری و ادمین)
- [ ] تست یکپارچهٔ دیتابیس/Repository
- [x] تست کامپوننت‌های فرانت‌اند با Vitest + Testing Library + jsdom (`Price`, `EmptyState`, `Pagination`, `Breadcrumb` و helpers قالب‌بندی؛ ۱۱ تست) و اجرا در `pnpm verify` و CI

## امنیت
- [ ] اعتبارسنجی و محدودیت آپلود فایل (نیازمند سامانهٔ آپلود)
- [ ] تأیید پرداخت سمت سرور و جلوگیری از Callback تکراری (نیازمند انتخاب Provider)

## Performance و SEO
- [ ] اندازه‌گیری Performance در برابر اهداف
- [x] SEO نهایی: `metadataBase`، canonical، OpenGraph/Twitter، `robots.txt`، `manifest.webmanifest`، JSON-LD (فروشگاه/سایت/محصول/مسیر) و noindex صفحات خصوصی
- [ ] Visual regression برای صفحات کلیدی

## Logging و Monitoring
- [x] Logging ساختاریافتهٔ درخواست‌های HTTP (JSON + هدر `x-request-id`) و ثبت امن خطاهای سرور در `backend/src/logging`
- [x] تست واحد قواعد لاگ‌گیری (`backend/test/logging/logging-rules.test.cjs`)
- [ ] جمع‌آوری متمرکز لاگ‌ها در محیط استقرار
- [ ] Monitoring و هشدار سلامت سرویس

## Backup و Recovery
- [ ] Backup خودکار دیتابیس و آزمون بازیابی

وضعیت: CI/CD پایه، Logging ساختاریافتهٔ HTTP، SEO نهایی، تست اعتبارسنجی Schemaهای مشترک و تست کامپوننت‌های فرانت‌اند آماده شدند (۹ تست shared، ۳۵ تست backend و ۱۱ تست فرانت موفق). سایر موارد فاز ۸ به زیرساخت و تصمیم‌های مالک وابسته‌اند.
