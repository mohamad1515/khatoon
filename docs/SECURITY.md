# چک‌لیست امنیت

- [x] هش رمز عبور با الگوریتم امن مانند Argon2id
- [x] Cookie امن و HttpOnly برای اطلاعات نشست در صورت استفاده
- [x] سیاست CSRF متناسب با روش احراز هویت
- [x] Rate Limiting برای ورود و مسیرهای حساس
- [x] کنترل دسترسی سمت Backend
- [x] بررسی مالکیت منابع و جلوگیری از IDOR
- [ ] اعتبارسنجی و محدودیت آپلود فایل
- [x] عدم افشای Stack Trace در Production
- [x] عدم ثبت Secret، Token و داده حساس در Log
- [x] مدیریت امن Refresh Token و ابطال نشست
- [ ] تأیید پرداخت سمت سرور
- [ ] جلوگیری از Callback و پرداخت تکراری
- [x] کنترل هم‌زمانی موجودی
- [x] مدیریت Secretها خارج از Git
- [ ] Backup و تست بازیابی
## Authentication (مرحلهٔ اولیه)

- رمز عبور با scrypt و salt تصادفی هش می‌شود.
- Access token کوتاه‌عمر است و در cookie HttpOnly نگه‌داری می‌شود.
- Refresh token، rotation، ابطال نشست، تأیید ایمیل و بازیابی رمز پیاده‌سازی شده‌اند.
- اجرای Auth واقعی به PostgreSQL و Migrationهای اعمال‌شده نیاز دارد.
- مقدار `ACCESS_TOKEN_SECRET` در `.env.example` فقط محلی است؛ برای هر محیط واقعی باید secret تصادفی جداگانه تنظیم شود.
