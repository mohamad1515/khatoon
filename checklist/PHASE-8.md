# فاز ۸ — انتشار

## CI/CD
- [x] workflow یکپارچهٔ GitHub Actions (`.github/workflows/ci.yml`) روی push به `main` و `pull_request` برای نصب، typecheck، lint، تست و build
- [x] اسکریپت `pnpm verify` در ریشه برای اجرای محلی typecheck/lint/test
- [x] فایل `.env.example` مطابق متغیرهای مستند
- [ ] استقرار خودکار (CD) با امکان Rollback پس از تعیین زیرساخت
- [ ] جداسازی محیط‌های Development/Staging/Production

## تست جامع
- [x] تست اعتبارسنجی فرم‌ها و Zod Schemaهای مشترک (`packages/shared/test/schemas.test.cjs`)
- [x] تست‌های E2E با Playwright برای ویترین (خانه، فهرست، دسته، جستجو، صفحهٔ محصول، سبد مهمان و ۴۰۴) با Mock API سبک — `frontend/e2e/storefront.spec.ts`
- [ ] E2E مسیرهای احراز هویت، Checkout و پنل ادمین (نیازمند دیتابیس/سرویس واقعی یا Mock کامل)
- [ ] تست یکپارچهٔ دیتابیس/Repository
- [x] تست کامپوننت‌های فرانت‌اند با Vitest + Testing Library + jsdom (`Price`, `EmptyState`, `Pagination`, `Breadcrumb` و helpers قالب‌بندی؛ ۱۱ تست) و اجرا در `pnpm verify` و CI

## امنیت
- [ ] اعتبارسنجی و محدودیت آپلود فایل (نیازمند سامانهٔ آپلود)
- [ ] تأیید پرداخت سمت سرور و جلوگیری از Callback تکراری (نیازمند انتخاب Provider)

## Performance و SEO
- [ ] اندازه‌گیری Performance در برابر اهداف
- [x] SEO نهایی: `metadataBase`، canonical، OpenGraph/Twitter، `robots.txt`، `manifest.webmanifest`، JSON-LD (فروشگاه/سایت/محصول/مسیر) و noindex صفحات خصوصی
- [x] Visual regression برای صفحات کلیدی با Playwright (`toHaveScreenshot`) برای خانه، فهرست، دسته و جزئیات محصول؛ مبناهای پلتفرم فعلی در `frontend/e2e/visual.spec.ts-snapshots` و به‌روزرسانی با `pnpm --filter @khatoon/web test:e2e:update`

## Logging و Monitoring
- [x] Logging ساختاریافتهٔ درخواست‌های HTTP (JSON + هدر `x-request-id`) و ثبت امن خطاهای سرور در `backend/src/logging`
- [x] تست واحد قواعد لاگ‌گیری (`backend/test/logging/logging-rules.test.cjs`)
- [ ] جمع‌آوری متمرکز لاگ‌ها در محیط استقرار
- [ ] Monitoring و هشدار سلامت سرویس

## Backup و Recovery
- [ ] Backup خودکار دیتابیس و آزمون بازیابی

وضعیت: CI/CD پایه، Logging ساختاریافتهٔ HTTP، SEO نهایی، تست اعتبارسنجی Schemaهای مشترک، تست کامپوننت‌های فرانت‌اند، E2E ویترین و Visual regression آماده شدند (۹ تست shared، ۳۵ تست backend، ۱۱ تست فرانت و ۱۰ تست E2E موفق). سایر موارد فاز ۸ به زیرساخت و تصمیم‌های مالک وابسته‌اند.
