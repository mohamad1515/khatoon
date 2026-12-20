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
- پرسش و پاسخ محصولات، پاسخ فروشگاه و مجوزهای `questions.read` / `questions.moderate` (`0011_lame_lionheart.sql`)
- گزارش تغییرات مدیریتی `admin_audit_logs` و مجوز `audit.read` برای Admin و Super Admin (`0012_gifted_spyke.sql`)
- تنظیمات فروشگاه `store_settings` (ردیف تک‌سطری با کلید `store`) (`0013_lively_korvac.sql`)
- محتوای بنرهای کمپین `campaign_banners` و مجوزهای `content.read`/`content.update` (`0014_real_saracen.sql`)

SQLهای هر migration در پوشهٔ `backend/drizzle` نگهداری می‌شوند. با Docker فعال اجرا: `pnpm db:migrate`.
