# راهبرد تست

## Backend
- Unit Tests برای Serviceها و قواعد کسب‌وکار
- Integration Tests برای دیتابیس و Repositoryها
- E2E Tests برای Endpointهای REST
- تست Authentication و Authorization
- تست تراکنش سفارش و موجودی
- تست پرداخت و Callback تکراری

## Frontend
- تست کامپوننت‌های کلیدی
- تست فرم‌ها و Zod Schemaها
- تست مدیریت خطا و وضعیت‌های Loading/Empty
- تست دسترسی و مسیرهای محافظت‌شده
- تست Responsive و Accessibility

## E2E
با Playwright مسیرهای حیاتی را تست کنید:
1. ثبت‌نام و ورود
2. جستجو و مشاهده محصول
3. افزودن به سبد خرید
4. Checkout
5. پرداخت آزمایشی
6. مشاهده سفارش در پنل کاربری
7. مدیریت سفارش در پنل ادمین

## کیفیت
نتایج تست باید واقعی و قابل تکرار باشند. تست شکست‌خورده نباید نادیده گرفته شود.

## اجرا
- تست‌های واحد قواعد آپلود تصویر: `backend/test/uploads/upload-rules.test.cjs` (تشخیص امضای فایل، نوع مجاز، حجم، فایل خالی، تناقض نوع و محتوا و مسیر ذخیره) — این تست‌ها با `pnpm --filter @khatoon/api test` اجرا می‌شوند.
- تست‌های واحد بک‌اند: `pnpm --filter @khatoon/api test` (شامل تست‌های یکپارچهٔ دیتابیس در صورت دسترسی به PostgreSQL)
- تست‌های اعتبارسنجی Schemaهای مشترک: `pnpm --filter @khatoon/shared test`
- تست‌های کامپوننت و helpers فرانت‌اند: `pnpm --filter @khatoon/web test` (Vitest + Testing Library + jsdom)
- بررسی کامل محلی (typecheck، lint و همهٔ تست‌ها): `pnpm verify`
- در CI، گردش‌کار `.github/workflows/ci.yml` این مراحل را همراه با `pnpm build` اجرا می‌کند.

### تست یکپارچهٔ دیتابیس و Repository
- فایل: `backend/test/integration/repository.integration.test.cjs` — با `node --test` و همان دستور `pnpm --filter @khatoon/api test` اجرا می‌شود.
- اتصال از `DATABASE_URL` (فایل `.env` ریشه یا متغیر محیطی) خوانده می‌شود؛ اگر PostgreSQL در دسترس نباشد تست‌ها با پیام روشن skip می‌شوند تا CI بدون دیتابیس نیز موفق بماند.
- همهٔ تست‌ها داخل یک Transaction اجرا و در پایان Rollback می‌شوند؛ هیچ داده‌ای در دیتابیس باقی نمی‌ماند.
- پوشش: خواندن کاتالوگ با فیلتر/جستجو/مرتب‌سازی و شمارش، ذخیره/خواندن/پاک‌کردن `imageUrl` محصول، تک‌سطری بودن و به‌روزرسانی جزئی تنظیمات فروشگاه، چرخهٔ ساخت/فیلتر/به‌روزرسانی بنرهای کمپین، Checkout اتمیک با Snapshot اقلام و رزرو/آزادسازی موجودی و پاک‌شدن سبد، گذارهای وضعیت سفارش و قاعدهٔ بازپرداخت، و محدودیت‌های دیتابیس (یکتایی ایمیل، FK اقلام سفارش، بازهٔ تعداد).
- برای بررسی خطاهای محدودیت دیتابیس از Savepoint (`tx.transaction`) استفاده می‌شود تا Transaction اصلی قابل ادامه باشد.

### E2E
- نصب یک‌بارهٔ مرورگر: `pnpm --filter @khatoon/web exec playwright install chromium`
- اجرا: `pnpm --filter @khatoon/web test:e2e`
- تست‌های ویترین با Playwright و Mock API حالت‌دار (`frontend/e2e/mock-api.mjs`) اجرا می‌شوند و به دیتابیس واقعی نیاز ندارند. Next dev و Mock API به‌صورت خودکار توسط Playwright روی پورت‌های ۳۱۰۰ و ۴۱۰۰ بالا می‌آیند.
  - کاربران آزمایشی Mock API: `customer@khatoon.test` (نقش Customer) و `admin@khatoon.test` (نقش Admin) با رمز `khatoon1234`.
  - نشست با cookie مدیریت می‌شود و سبد، آدرس، سفارش و پاسخ‌های پنل ادمین در حافظه نگه‌داری می‌شوند؛ `POST /__test__/reset` وضعیت را به دادهٔ اولیه برمی‌گرداند و هر تست پیش از اجرا آن را صدا می‌زند.
- پوشش مسیرها:
  - `frontend/e2e/storefront.spec.ts` — خانه، فهرست، دسته، جستجو، محصول، سبد مهمان و ۴۰۴
  - `frontend/e2e/auth.spec.ts` — ثبت‌نام، ورود، خطای اعتبارنامه، خروج از حساب و سرصفحه و بازگشت از ورود به Checkout
  - `frontend/e2e/checkout.spec.ts` — ثبت آدرس، کد تخفیف معتبر/نامعتبر، ثبت سفارش و جزئیات سفارش
  - `frontend/e2e/admin.spec.ts` — پیام مهمان/عدم دسترسی، داشبورد مدیریت، تغییر وضعیت سفارش با اطلاعات ارسال، آپلود تصویر بنر (با رد فایل نامعتبر) و ساخت محصول با تصویر آپلودشده، مشاهده در فروشگاه و حذف تصویر
  - `frontend/e2e/account.spec.ts` — ویرایش آدرس، تغییر آدرس پیش‌فرض و حذف آدرس با تأیید
- Visual regression با `toHaveScreenshot` برای صفحات کلیدی در `frontend/e2e/visual.spec.ts`؛ اسکرین‌شات‌های مبنا پلتفرم‌محور هستند (`*-win32.png` روی ویندوز) و با `pnpm --filter @khatoon/web test:e2e:update` به‌روزرسانی می‌شوند.
- E2E با سرویس واقعی (PostgreSQL و API واقعی) پس از آماده‌شدن محیط Staging اضافه می‌شود.
