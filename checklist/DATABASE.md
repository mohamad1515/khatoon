# Migrationهای پایگاه داده

- `0003_auth_schema.sql`: ساخت users، roles، permissions و جدول‌های اتصال
- `0004_seed_roles.sql`: ایجاد Customer/Admin/Super Admin و permissionهای پایه

برای دیتابیس خالی، migrationهای Drizzle شامل:
- احراز هویت و نقش‌ها
- کاتالوگ
- سبد و علاقه‌مندی‌ها
- آدرس‌ها، موجودی و سفارش‌ها
- ارسال و پرداخت
- refresh session
- نظرات و امتیاز محصولات (`0010_new_jimmy_woo.sql`)

SQLهای هر migration در پوشهٔ `backend/drizzle` نگهداری می‌شوند. با Docker فعال اجرا: `pnpm db:migrate`.
