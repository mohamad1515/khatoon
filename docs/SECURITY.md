# چک‌لیست امنیت

- [x] هش رمز عبور با الگوریتم امن مانند Argon2id
- [x] Cookie امن و HttpOnly برای اطلاعات نشست در صورت استفاده
- [x] سیاست CSRF متناسب با روش احراز هویت
- [x] Rate Limiting برای ورود و مسیرهای حساس
- [x] کنترل دسترسی سمت Backend
- [x] بررسی مالکیت منابع و جلوگیری از IDOR
- [x] اعتبارسنجی و محدودیت آپلود فایل
- [x] عدم افشای Stack Trace در Production
- [x] عدم ثبت Secret، Token و داده حساس در Log
- [x] مدیریت امن Refresh Token و ابطال نشست
- [ ] تأیید پرداخت سمت سرور
- [ ] جلوگیری از Callback و پرداخت تکراری
- [x] کنترل هم‌زمانی موجودی
- [x] مدیریت Secretها خارج از Git
- [ ] Backup و تست بازیابی
## آپلود تصویر

- `POST /api/v1/admin/uploads/image` فقط با نقش‌های دارای `products.update` یا `content.update` در دسترس است.
- نوع فایل (JPEG/PNG/WebP)، حجم (حداکثر ۲ مگابایت) و امضای بایتی فایل (magic bytes) در Backend بررسی می‌شوند؛ فقط فایل‌های معتبر با نام تصادفی ذخیره می‌شوند.
- فایل‌ها از مسیر `/uploads/<fileName>` با هدر `X-Content-Type-Options: nosniff` سرو می‌شوند و نام اصلی کاربر هرگز در مسیر ذخیره استفاده نمی‌شود.
- در Production پوشهٔ `UPLOAD_DIR` باید روی فضای پایدار (Volume/Object Storage) با Backup قرار بگیرد.
## Authentication (مرحلهٔ اولیه)

- رمز عبور با scrypt و salt تصادفی هش می‌شود.
- Access token کوتاه‌عمر است و در cookie HttpOnly نگه‌داری می‌شود.
- Refresh token، rotation، ابطال نشست، تأیید ایمیل و بازیابی رمز پیاده‌سازی شده‌اند.
- اجرای Auth واقعی به PostgreSQL و Migrationهای اعمال‌شده نیاز دارد.
- مقدار `ACCESS_TOKEN_SECRET` در `.env.example` فقط محلی است؛ برای هر محیط واقعی باید secret تصادفی جداگانه تنظیم شود.
