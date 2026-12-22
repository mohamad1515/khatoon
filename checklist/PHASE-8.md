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
- [x] گسترش Mock API به API حالت‌دار (`frontend/e2e/mock-api.mjs`): نشست cookie، ثبت‌نام/ورود/خروج، سبد، علاقه‌مندی، آدرس، سفارش، داشبورد و مدیریت سفارش ادمین و endpoint `POST /__test__/reset`
- [x] کمکی‌های مشترک E2E (`frontend/e2e/support.ts`) با کاربران آزمایشی `customer@khatoon.test` و `admin@khatoon.test`
- [x] E2E مسیرهای احراز هویت — `frontend/e2e/auth.spec.ts` (ثبت‌نام، ورود، خطای اعتبارنامه، خروج از حساب و سرصفحه و بازگشت به Checkout پس از ورود)
- [x] E2E مسیر Checkout — `frontend/e2e/checkout.spec.ts` (ثبت آدرس، کد تخفیف معتبر/نامعتبر، ثبت سفارش و مشاهدهٔ جزئیات)
- [x] E2E پنل ادمین — `frontend/e2e/admin.spec.ts` (پیام مهمان، عدم دسترسی مشتری، داشبورد، تغییر وضعیت سفارش با اطلاعات ارسال، آپلود تصویر بنر با رد فایل نامعتبر و ساخت محصول با تصویر آپلودشده و حذف آن)
- [ ] E2E با سرویس واقعی (PostgreSQL و API واقعی) پس از آماده‌شدن محیط Staging
- [x] تست یکپارچهٔ دیتابیس/Repository — `backend/test/integration/repository.integration.test.cjs` روی PostgreSQL واقعی با Transaction و Rollback (بدون باقی‌ماندن داده) و auto-skip در نبود دیتابیس
- [x] پوشش تست یکپارچه: کاتالوگ (فیلتر/جستجو/مرتب‌سازی/شمارش)، تنظیمات تک‌سطری و به‌روزرسانی جزئی، چرخهٔ بنرها، Checkout اتمیک با Snapshot/رزرو/آزادسازی موجودی و پاک‌شدن سبد، گذارهای وضعیت سفارش و بازپرداخت و محدودیت‌های دیتابیس (یکتایی ایمیل، FK، بازهٔ تعداد)
- [x] مستندسازی تست یکپارچه و روش skip/rollback در `docs/TESTING.md`
- [x] تست کامپوننت‌های فرانت‌اند با Vitest + Testing Library + jsdom (`Price`, `EmptyState`, `Pagination`, `Breadcrumb` و helpers قالب‌بندی؛ ۱۱ تست) و اجرا در `pnpm verify` و CI

## امنیت
- [x] اعتبارسنجی و محدودیت آپلود فایل — `POST /api/v1/admin/uploads/image` با مجوز `products.update` یا `content.update` (پشتیبانی چند مجوز در `RequirePermission`)، بررسی نوع MIME، حجم (حداکثر ۲ مگابایت) و امضای بایتی فایل (JPEG/PNG/WebP)، ذخیره با نام تصادفی در `UPLOAD_DIR`، سرو استاتیک `/uploads/` با `X-Content-Type-Options: nosniff`؛ قواعد در `backend/src/uploads/upload-rules.ts` و ۸ تست واحد در `backend/test/uploads/upload-rules.test.cjs` (به‌همراه ۳ تست قواعد چندمجوزی در `backend/test/auth/permission-rules.test.cjs`)؛ فیلد آپلود در فرم‌های محصول و بنر (`frontend/src/components/admin/image-upload-field.tsx`) با اعتبارسنجی سمت کلاینت و E2E آپلود/رد فایل نامعتبر
- [ ] تأیید پرداخت سمت سرور و جلوگیری از Callback تکراری (نیازمند انتخاب Provider)

## Performance و SEO
- [ ] اندازه‌گیری Performance در برابر اهداف (نیازمند محیط Staging و ابزار اندازه‌گیری؛ اهداف و روش در `docs/PERFORMANCE.md` تعریف شد)
- [x] تعریف اهداف عملکرد و روش اندازه‌گیری در `docs/PERFORMANCE.md` (LCP/INP/CLS، TTFB، حجم JS اولیه و زمان پاسخ API)
- [x] SEO نهایی: `metadataBase`، canonical، OpenGraph/Twitter، `robots.txt`، `manifest.webmanifest`، JSON-LD (فروشگاه/سایت/محصول/مسیر) و noindex صفحات خصوصی
- [x] Visual regression برای صفحات کلیدی با Playwright (`toHaveScreenshot`) برای خانه، فهرست، دسته و جزئیات محصول؛ مبناهای پلتفرم فعلی در `frontend/e2e/visual.spec.ts-snapshots` و به‌روزرسانی با `pnpm --filter @khatoon/web test:e2e:update`

## Logging و Monitoring
- [x] Logging ساختاریافتهٔ درخواست‌های HTTP (JSON + هدر `x-request-id`) و ثبت امن خطاهای سرور در `backend/src/logging`
- [x] تست واحد قواعد لاگ‌گیری (`backend/test/logging/logging-rules.test.cjs`)
- [ ] جمع‌آوری متمرکز لاگ‌ها در محیط استقرار
- [x] Health API توسعه‌یافته: `/api/v1/health`، `/health/live` و `/health/ready` با بررسی `select 1` و مهلت ۲ ثانیه؛ پاسخ `200/503` و اسکیمای مشترک `healthReadinessSchema`
- [x] قواعد سلامت در `backend/src/health/health-rules.ts` و تست واحد `backend/test/health/health-rules.test.cjs`
- [x] Monitoring و هشدار سلامت سرویس: Probeهای پیشنهادی، آستانه‌های هشدار و هشدارهای مبتنی بر لاگ در `docs/MONITORING.md` و ارجاع در `docs/LOGGING.md` و `docs/DEPLOYMENT.md`

## Backup و Recovery
- [ ] Backup خودکار دیتابیس و آزمون بازیابی

وضعیت: CI/CD پایه، Logging ساختاریافتهٔ HTTP، SEO نهایی، سامانهٔ آپلود تصویر با اعتبارسنجی فایل، تست اعتبارسنجی Schemaهای مشترک (۱۲ تست)، تست کامپوننت‌های فرانت‌اند (۱۱ تست)، E2E ویترین/احراز هویت/Checkout/پنل ادمین/حساب کاربری با Mock API حالت‌دار (۱۹ تست) و Visual regression (۴ تست) آماده شدند؛ مجموع تست‌های E2E موفق ۲۴ مورد و تست‌های بک‌اند ۶۶ مورد (۵۹ واحد + ۷ یکپارچهٔ دیتابیس) است. Health Probeهای Liveness/Readiness، قواعد و تست آن‌ها و سند مانیتورینگ/عملکرد (`docs/MONITORING.md` و `docs/PERFORMANCE.md`) افزوده شدند. موارد باقی‌مانده (CD، جداسازی محیط‌ها، جمع‌آوری متمرکز لاگ، Backup، اندازه‌گیری Performance در برابر اهداف، تأیید پرداخت سمت سرور و E2E با سرویس واقعی) به زیرساخت و تصمیم‌های مالک وابسته‌اند و در `checklist/REMAINING.md` فهرست شده‌اند.
