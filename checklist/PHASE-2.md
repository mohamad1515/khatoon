# وضعیت زیرساخت

- [x] pnpm workspace
- [x] Next.js storefront و تنظیمات TypeScript/ESLint
- [x] NestJS، API نسخه‌دار و health check
- [x] پکیج مشترک و Zod
- [x] PostgreSQL، Drizzle و Docker Compose
- [x] Migration اولیه تولید شده
- [x] Swagger/OpenAPI
- [x] فایل env نمونه و مستند راه‌اندازی
- [x] Build همه پکیج‌ها
- [x] Typecheck همه پکیج‌ها
- [x] Lint همه اپ‌ها
- [x] Compose config معتبر
- [x] بررسی HTTP زنده برای صفحه و API سلامت
- [x] بالا آوردن دیتابیس و اعمال Migration روی PostgreSQL در دسترس (Render)؛ Docker محلی در دسترس نیست

وضعیت: زیرساخت کد آماده است. دیتابیس PostgreSQL روی Render با ۱۰ migration و ۲۰ جدول فعال است و `pnpm db:migrate` موفق اجرا شد.
