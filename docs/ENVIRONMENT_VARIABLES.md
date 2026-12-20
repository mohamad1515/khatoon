# متغیرهای محیطی

فایل `.env.example` نمونه تنظیمات توسعه محلی است. فایل `.env` محلی است و نباید Commit شود.

| متغیر | مصرف‌کننده | کاربرد |
|---|---|---|
| `NODE_ENV` | API | محیط اجرا |
| `PORT` | API | پورت HTTP (پیش‌فرض 4000) |
| `DATABASE_URL` | API / Drizzle | اتصال PostgreSQL |
| `FRONTEND_URL` | API | مبدأ مجاز CORS |
| `NEXT_PUBLIC_API_BASE_URL` | وب | نشانی REST API در مرورگر |
| `NEXT_PUBLIC_SITE_URL` | وب | نشانی پایهٔ سایت برای `sitemap.xml` |
| `ACCESS_TOKEN_SECRET` | API | کلید امضای access token و تأیید ایمیل |
| `REFRESH_TOKEN_SECRET` | API | کلید امضای لینک بازیابی رمز |
| `SHIPPING_COST_TOMAN` | API | هزینهٔ ثابت و سروری ارسال به تومان (مقدار جایگزین وقتی تنظیمات فروشگاه ثبت نشده باشد) |
| `POSTGRES_PASSWORD` | Compose | گذرواژه دیتابیس توسعه |
