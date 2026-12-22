# وضعیت مشکلات شناخته‌شده

- Metadata قدیمی Drizzle همگام شد و migration‌های جدید با snapshotهای تمیز تولید می‌شوند. اجرای migration روی PostgreSQL محلی Docker در این محیط تأیید نشده است؛ `pnpm db:migrate` روی PostgreSQL ابری Render موفق بود (۱۵ migration، ۲۵ جدول).
- Migration `0011_lame_lionheart.sql` برای جدول پرسش و پاسخ محصولات و مجوزهای `questions.read` / `questions.moderate` تولید و روی PostgreSQL ابری Render اعمال شد.
- Migration `0012_gifted_spyke.sql` برای جدول `admin_audit_logs` و مجوز `audit.read` تولید و روی PostgreSQL ابری Render اعمال شد (۱۳ migration، ۲۳ جدول).
- Migration `0013_lively_korvac.sql` برای جدول `store_settings` روی PostgreSQL ابری Render اعمال شد (۱۴ migration، ۲۴ جدول).
- Migration `0014_real_saracen.sql` برای جدول `campaign_banners` و مجوزهای `content.read`/`content.update` روی PostgreSQL ابری Render اعمال و مجوزهای Admin/Super Admin بررسی شد (۱۵ migration، ۲۵ جدول).
- Migration 0009 برای جدول کوپن‌ها و تخفیف سفارش تولید و روی PostgreSQL ابری Render اعمال شد.
- اطلاعات اولیهٔ کاتالوگ دیگر به‌صورت خودکار وارد نمی‌شود؛ داده‌ها باید از پنل مدیریت ثبت شوند.
- UI محصول و دسته از تصویر واقعی در صورت ثبت `image_url` استفاده می‌کند؛ فایل‌های واقعی فعلاً در کاتالوگ وجود ندارند.
- تصاویر محصول و بنر از پنل مدیریت با `POST /api/v1/admin/uploads/image` بارگذاری می‌شوند و روی دیسک محلی (`UPLOAD_DIR`، پیش‌فرض `uploads/`) ذخیره می‌شوند؛ برای Production باید Object Storage یا Volume پایدار با Backup تنظیم شود.
- Checkout فعلی آدرس، موجودی و سفارش را پیاده می‌کند؛ درگاه پرداخت واقعی و هزینهٔ ثبت‌شدهٔ ارسال هنوز فعال نشده‌اند.
- هزینهٔ ارسال در Backend از تنظیمات فروشگاه (`store_settings`) خوانده می‌شود و در نبود ردیف تنظیمات به متغیر `SHIPPING_COST_TOMAN` برمی‌گردد؛ از payload مشتری پذیرفته نمی‌شود. آستانهٔ ارسال رایگان نیز از تنظیمات اعمال می‌شود.
- پرداخت و ارسال برای محیط‌های واقعی Provider ایمن ندارند؛ Schema و وضعیت‌ها آماده‌اند و درگاه باید با اعتبارنامهٔ معتبر متصل شود.
- تأیید ایمیل و بازیابی رمز بدون Provider SMTP/Email فعال هستند؛ در محیط توسعه توکن‌ها در پاسخ توسعه بازگردانده می‌شوند، اما ارسال واقعی هنوز نیازمند تنظیم Provider است.
