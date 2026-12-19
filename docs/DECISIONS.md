# تصمیم‌های فنی

## 2026-12-13 — Shared package به‌صورت CommonJS build

پکیج `@khatoon/shared` پیش از مصرف در API و وب build می‌شود و خروجی JS و declaration را در `dist` ارائه می‌دهد. این روش resolution TypeScript را بین NestJS (CommonJS) و Next.js هماهنگ نگه می‌دارد.

## 2026-12-13 — REST client و مستندات API

در وب TanStack Query برای درخواست‌های REST استفاده می‌شود. API با Swagger/OpenAPI مستند شده است. Apollo به علت معماری REST اضافه نشده است.

## 2026-12-13 — API نسخه‌دار

پیشوند endpointها `/api/v1` است تا با قرارداد REST مستندات پروژه هماهنگ باشد.
# فاز ۳ — تصمیم‌های معماری اولیه

## 2026-12-13 — هویت و نقش‌ها

ایمیل شناسه ورود اولیه است. مدل‌های Customer، Admin و Super Admin در RBAC لحاظ می‌شوند؛ Guest نشست کاربری ندارد. این مرحله هنوز روش تأیید ایمیل/موبایل و سیاست نشست را قطعی نکرده است. رمز عبور در قرارداد ورودی ۱۰ تا ۱۲۸ کاراکتر است.

## داده‌های اولیه

جداول users، roles، permissions، user_roles و role_permissions در Migration فاز ۳ تعریف شدند. جدول‌های تخصیص از کلید اصلی مرکب برای جلوگیری از انتساب تکراری استفاده می‌کنند.
## 2026-12-19 — قواعد نظرات و امتیاز محصولات

ثبت نظر فقط برای کاربرانی مجاز است که سفارش غیرلغوشده شامل آن محصول دارند؛ هر کاربر برای هر محصول یک نظر ثبت می‌کند. نظرها ابتدا با وضعیت `pending` ذخیره و پس از تأیید مدیر (`reviews.moderate`) در صفحهٔ محصول نمایش داده می‌شوند. میانگین امتیاز فقط از نظرات تأییدشده محاسبه می‌شود و برچسب «خریدار محصول» فقط بر اساس سفارش واقعی همان کاربر نمایش داده می‌شود.

## Ecommerce store context

The current storefront is a Persian home-food and condiments shop, not a cosmetics store. Product UX work follows `docs/UI_PRODUCT_EXPERIENCE.md` and includes spices, blends, tomato pastes, prepared herbs, and cooked vegetables.
