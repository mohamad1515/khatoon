# فاز ۷ — داشبورد ادمین

## داشبورد و نمودارها
- [x] API خلاصهٔ گزارش (`GET /api/v1/admin/reports/summary`) با مجوز `reports.read`
- [x] API داشبورد مدیریتی (`GET /api/v1/admin/reports/dashboard`): شاخص‌ها، نمودار فروش ۱۴ روز گذشته، توزیع وضعیت سفارش‌ها، آخرین سفارش‌ها و شمارش نظرات/پرسش‌های در انتظار بررسی
- [x] صفحهٔ `/admin` با کارت‌های شاخص، نمودار ستونی دسترس‌پذیر فروش (بدون کتابخانهٔ جدید)، توزیع وضعیت و جدول آخرین سفارش‌ها
- [x] حالت‌های بارگذاری، خطا، عدم دسترسی (۴۰۱/۴۰۳) و خالی در داشبورد
- [x] منوی مشترک مدیریت (`AdminNav`) در همهٔ صفحه‌های `/admin`
- [x] تست واحد قواعد سری زمانی و توزیع وضعیت (`backend/test/admin/dashboard-rules.test.cjs`)

## مدیریت محصولات، سفارش‌ها و کاربران
- [x] CRUD محصولات، دسته‌ها و زیر‌دسته‌ها با کنترل Permission در API
- [x] فهرست و تغییر وضعیت سفارش و ثبت اطلاعات ارسال از پنل
- [x] مدیریت کاربران و تغییر نقش‌ها

## محتوا، تخفیف و تنظیمات
- [x] مدیریت کوپن و تخفیف (`/admin/coupons`)
- [x] رفع بازنویسی مقدار پیش‌فرض در به‌روزرسانی جزئی کوپن (استفاده از Patch Schema بدون default)
- [x] صفحهٔ تنظیمات فروشگاه (`/admin/settings`): جدول تک‌سطری `store_settings`، API مدیریتی `GET/PATCH /api/v1/admin/settings` با مجوز `settings.read`/`settings.update` و ثبت `settings.update` در Audit Log
- [x] API عمومی `GET /api/v1/settings/public` و اتصال تنظیمات به ویترین: هزینهٔ ارسال و آستانهٔ ارسال رایگان در Checkout، نمایش تماس/نشانی/شبکه‌های اجتماعی و متن دربارهٔ ما در فوتر و نوار حالت تعمیر
- [x] migration `0013_lively_korvac.sql` و تست واحد قواعد هزینهٔ ارسال (`backend/test/settings/settings-rules.test.cjs`)
- [x] مدیریت محتوا و بنرهای کمپین (`/admin/banners`): جدول `campaign_banners` با جایگاه‌های `home-strip` و `home-campaign`، بازهٔ نمایش، ترتیب و وضعیت فعال؛ API مدیریتی با مجوز `content.read`/`content.update` و ثبت `banner.create`/`banner.update`/`banner.delete` در Audit Log
- [x] API عمومی `GET /api/v1/banners` و نمایش بنرها در صفحهٔ اصلی (نوار تبلیغاتی + جایگزینی کمپین‌های مدیریت‌شده با fallback به کمپین‌های ثابت)
- [x] migration `0014_real_saracen.sql` (جدول `campaign_banners` و مجوزهای `content.read`/`content.update`) و تست واحد قواعد نمایش بنر (`backend/test/content/banner-rules.test.cjs`)

## گزارش‌ها و Audit Logs
- [x] تصمیم ثبت Audit Log برای عملیات حساس مدیریتی و افزودن مجوز `audit.read` به Admin و Super Admin
- [x] Schema جدول `admin_audit_logs` و migration `0012_gifted_spyke.sql`
- [x] سرویس ثبت گزارش با snapshot نام و ایمیل کاربر مدیر (ثبت خطا در Audit Log مانع انجام عملیات اصلی نمی‌شود)
- [x] ثبت خودکار عملیات: نقش کاربران، کوپن‌ها، وضعیت سفارش، کاتالوگ (محصول/دسته/زیر‌دسته) و بررسی نظرات و پرسش‌ها
- [x] API فهرست گزارش تغییرات با صفحه‌بندی (`GET /api/v1/admin/audit-logs`)
- [x] صفحهٔ `/admin/audit-logs` با جدول، صفحه‌بندی و حالت‌های بارگذاری/خالی/خطا/عدم دسترسی
- [x] تست واحد صفحه‌بندی گزارش تغییرات (`backend/test/audit/audit-log-rules.test.cjs`)
- [x] اعمال migration روی PostgreSQL ابری Render و بررسی جدول و مجوز `audit.read`
- [x] اعمال migrationهای `0013_lively_korvac.sql` و `0014_real_saracen.sql` روی PostgreSQL ابری Render و بررسی جدول‌های `store_settings` و `campaign_banners` و مجوزهای `content.read`/`content.update` برای Admin و Super Admin
- [x] بررسی زندهٔ API: پاسخ ۴۰۳ برای کاربر عادی، داشبورد ۲۰۰ با ۱۴ روز سری زمانی، ثبت `coupon.create` و `coupon.update` برای مدیر و صفحه‌بندی گزارش تغییرات

وضعیت: تمام موارد فاز ۷ کامل شدند (migrationهای `0012` تا `0014`؛ ۲۹ تست واحد موفق). migrationهای `0013` و `0014` روی PostgreSQL ابری Render اعمال و جدول‌ها و مجوزهای `content.read`/`content.update` بررسی شدند (۱۵ migration، ۲۵ جدول).