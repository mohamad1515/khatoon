# بازبینی checklist — 2026-12-22

این فایل نتیجهٔ بازبینی همهٔ فایل‌های `checklist/` است: کارهای انجام‌شده در این بازبینی و کارهای باقی‌مانده‌ای که به تصمیم مالک یا آماده‌شدن زیرساخت وابسته‌اند.

## انجام‌شده در این بازبینی

- [x] سامانهٔ آپلود تصویر با اعتبارسنجی فایل (تکمیل PHASE-8 «امنیت» و ایدهٔ UI)
  - Backend: `backend/src/uploads/` شامل `upload-rules.ts` (تشخیص امضای JPEG/PNG/WebP، سقف ۲ مگابایت، رد فایل خالی/نامعتبر/متناقض، مسیر `UPLOAD_DIR`)، `uploads.service.ts`، `uploads.controller.ts` (`POST /api/v1/admin/uploads/image`) و `uploads.module.ts`
  - مجوزها: پشتیبانی چند مجوز در `RequirePermission` و `PermissionGuard`؛ آپلود با `products.update` یا `content.update`
  - سرو استاتیک امن `/uploads/` با `X-Content-Type-Options: nosniff` در `backend/src/main.ts`
  - Shared: `IMAGE_UPLOAD_MAX_BYTES`، `imageUploadMimeTypes`، `imageUploadResponseSchema` و `UPLOAD_DIR` در `environmentSchema`
  - Frontend: `apiUpload` در `frontend/src/lib/api.ts`، کامپوننت `ImageUploadField` با اعتبارسنجی سمت کلاینت و پیش‌نمایش، اتصال به فرم‌های `/admin/catalog` و `/admin/banners` و استایل‌های مربوطه
  - تست‌ها: ۸ تست واحد در `backend/test/uploads/upload-rules.test.cjs`، ۳ تست قواعد چندمجوزی در `backend/test/auth/permission-rules.test.cjs`، ۱ تست schema در `packages/shared/test/schemas.test.cjs`، E2E آپلود و رد فایل نامعتبر در `frontend/e2e/admin.spec.ts` و پشتیبانی Mock API
  - مستندات: `docs/API_CONVENTIONS.md`، `docs/SECURITY.md`، `docs/ENVIRONMENT_VARIABLES.md`، `docs/TESTING.md`، `docs/DEPLOYMENT.md`، `docs/KNOWN_ISSUES.md`، `docs/UI_PRODUCT_EXPERIENCE.md`، `docs/UI-UX-ACCEPTANCE-CRITERIA.md` و `.env.example` / `.gitignore`
- [x] تکمیل بخش محصولات پنل ادمین برای ورود تصاویر واقعی: پیش‌نمایش تصویر و دکمهٔ «حذف تصویر» در فرم محصول، ستون «تصویر» (بندانگشتی/«بدون تصویر») در جدول محصولات، اسکرول خودکار به فرم هنگام ویرایش، راهنمای ساخت زیر‌دسته و غیرفعال‌شدن افزودن محصول بدون زیر‌دسته؛ `UPLOAD_PUBLIC_BASE_URL` برای لینک تصاویر در Production؛ CRUD محصولات در Mock API و E2E «ساخت محصول با تصویر → نمایش در فروشگاه → حذف تصویر» + تست یکپارچهٔ ذخیره/پاک‌شدن `imageUrl`
- [x] خروج از حساب در سرصفحه و منوی موبایل (علاوه بر صفحهٔ حساب) با پاک‌سازی سبد/علاقه‌مندی و بازگشت به صفحهٔ اصلی + تست E2E (`frontend/e2e/auth.spec.ts`)
- [x] نمایش ایمیل تماس فروشگاه از تنظیمات عمومی در فوتر (`frontend/src/components/layout/site-footer.tsx`)
- [x] اصلاح موارد نیمه‌کاره/قدیمی مستندات: تیتر «فاز ۳ — در حال پیاده‌سازی» در `docs/API_CONVENTIONS.md`، شمارش قدیمی migrationها در `docs/KNOWN_ISSUES.md`، آمار تست‌ها و توضیح فازهای ۳/۸ در `docs/PROGRESS.md` و `checklist/PHASE-8.md`
- [x] اجرای اعتبارسنجی: `pnpm --filter @khatoon/shared test` (۱۲ تست)، `pnpm --filter @khatoon/api test` (۶۶ تست شامل ۷ تست یکپارچهٔ دیتابیس)، `pnpm --filter @khatoon/web test` (۱۱ تست)، `pnpm --filter @khatoon/web exec playwright test e2e/admin.spec.ts` (۵ تست) و `e2e/auth.spec.ts` (۶ تست)، typecheck و lint بک‌اند و فرانت‌اند و `pnpm build`

## باقی‌مانده‌ها (مسدود به تصمیم مالک یا زیرساخت)

| مورد | منبع در checklist | وابستگی |
|---|---|---|
| درگاه پرداخت واقعی، Callback و Refund | `README.md`، `PHASE-8.md` | انتخاب Provider و اعتبارنامه‌های پرداخت |
| تأیید پرداخت سمت سرور و جلوگیری از Callback تکراری | `PHASE-8.md`، `docs/SECURITY.md` | انتخاب Provider پرداخت |
| اتصال رهگیری مرسوله به سرویس حمل | `README.md`، `PHASE-8.md` | انتخاب سرویس حمل و اعتبارنامه |
| تصاویر واقعی محصول/بسته‌بندی و دادهٔ قطعی وزن، ترکیبات و نگهداری | `PHASE-4.md` | دریافت فایل‌ها و دادهٔ تأییدشده از مالک |
| نمایش زمان‌بندی ارسال در صفحه‌های مرتبط | `docs/UI_PRODUCT_EXPERIENCE.md` | تصمیم مالک دربارهٔ فیلد و متن زمان‌بندی (اطلاعات تماس انجام شد) |
| استقرار خودکار (CD) با Rollback و جداسازی Development/Staging/Production | `PHASE-8.md` | انتخاب زیرساخت استقرار |
| جمع‌آوری متمرکز لاگ‌ها | `PHASE-8.md` | تعیین زیرساخت استقرار |
| Backup خودکار دیتابیس و آزمون بازیابی | `PHASE-8.md`، `docs/SECURITY.md` | تعیین زیرساخت استقرار |
| اندازه‌گیری Performance در برابر اهداف `docs/PERFORMANCE.md` | `PHASE-8.md` | آماده‌شدن محیط Staging و ابزار اندازه‌گیری |
| E2E با سرویس واقعی (PostgreSQL و API واقعی) | `PHASE-8.md` | آماده‌شدن محیط Staging |
| نگهداری تصاویر آپلودی روی Object Storage یا Volume پایدار در Production | `docs/DEPLOYMENT.md`، `docs/SECURITY.md` | تصمیم زیرساخت Production (فعلاً `UPLOAD_DIR` محلی) |

## نکات اجرایی

- پس از استقرار، مقدار `UPLOAD_DIR` را در `.env` تنظیم کنید؛ پوشهٔ `uploads/` در `.gitignore` قرار دارد و نباید Commit شود.
- گیت‌ورک CI موجود (`.github/workflows/ci.yml`) تست‌های جدید آپلود و اسکیمای مشترک را به‌صورت خودکار اجرا می‌کند؛ نیازی به تغییر workflow نبود.
