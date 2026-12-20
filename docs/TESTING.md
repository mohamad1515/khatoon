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
