# متغیرهای محیطی

فایل `.env.example` نمونه تنظیمات توسعه محلی است. فایل `.env` محلی است و نباید Commit شود.

| متغیر | مصرف‌کننده | کاربرد |
|---|---|---|
| `NODE_ENV` | API | محیط اجرا |
| `PORT` | API | پورت HTTP (پیش‌فرض 4000) |
| `DATABASE_URL` | API / Drizzle | اتصال PostgreSQL |
| `FRONTEND_URL` | API | مبدأ مجاز CORS |
| `NEXT_PUBLIC_API_BASE_URL` | وب | نشانی REST API در مرورگر |
| `POSTGRES_PASSWORD` | Compose | گذرواژه دیتابیس توسعه |
