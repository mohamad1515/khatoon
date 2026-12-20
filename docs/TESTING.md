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
- تست‌های واحد بک‌اند: `pnpm --filter @khatoon/api test`
- تست‌های اعتبارسنجی Schemaهای مشترک: `pnpm --filter @khatoon/shared test`
- تست‌های کامپوننت و helpers فرانت‌اند: `pnpm --filter @khatoon/web test` (Vitest + Testing Library + jsdom)
- بررسی کامل محلی (typecheck، lint و همهٔ تست‌ها): `pnpm verify`
- در CI، گردش‌کار `.github/workflows/ci.yml` این مراحل را همراه با `pnpm build` اجرا می‌کند.

### E2E
- نصب یک‌بارهٔ مرورگر: `pnpm --filter @khatoon/web exec playwright install chromium`
- اجرا: `pnpm --filter @khatoon/web test:e2e`
- تست‌های ویترین با Playwright و یک Mock API سبک (`frontend/e2e/mock-api.mjs`) اجرا می‌شوند و به دیتابیس واقعی نیاز ندارند. Next dev و Mock API به‌صورت خودکار توسط Playwright روی پورت‌های ۳۱۰۰ و ۴۱۰۰ بالا می‌آیند.
- E2E مسیرهای احراز هویت/Checkout/ادمین پس از آماده‌شدن دیتابیس یا Mock کامل اضافه می‌شود.
- Visual regression با `toHaveScreenshot` برای صفحات کلیدی در `frontend/e2e/visual.spec.ts`؛ اسکرین‌شات‌های مبنا پلتفرم‌محور هستند (`*-win32.png` روی ویندوز) و با `pnpm --filter @khatoon/web test:e2e:update` به‌روزرسانی می‌شوند.
