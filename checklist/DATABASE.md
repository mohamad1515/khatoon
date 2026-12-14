# Migrationهای هویت و نقش‌ها

- `0003_auth_schema.sql`: ساخت users، roles، permissions و جدول‌های اتصال
- `0004_seed_roles.sql`: ایجاد Customer/Admin/Super Admin و permissionهای پایه

این SQLها یک‌بار روی PostgreSQL توسعه اعمال شده‌اند. metadata migrationهای قبلی Drizzle به prompt تعاملی رسیده است؛ برای دیتابیس خالی اجرای مستقیم همین دو فایل با `psql` ممکن است تا metadata مهاجرت در commit بعدی تمیز شود.
