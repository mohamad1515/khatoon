# متغیرهای محیطی

فایل `.env.example` نمونه تنظیمات توسعه محلی است. فایل `.env` محلی است و نباید Commit شود.

| متغیر | مصرف‌کننده | کاربرد |
|---|---|---|
| `NODE_ENV` | API | محیط اجرا |
| `PORT` | API | پورت HTTP (پیش‌فرض 4000) |
| `DATABASE_URL` | API / Drizzle | اتصال PostgreSQL |
| `FRONTEND_URL` | API | مبدأ مجاز CORS |
| `NEXT_PUBLIC_API_BASE_URL` | وب | نشانی REST API در مرورگر؛ در Vercel خالی بگذارید تا فراخوانی‌ها هم‌مبدأ (`/api/v1`) و از مسیر Rewrite به سرویس `backend` بروند (فقط توسعهٔ محلی بدون Proxy) |
| `NEXT_PUBLIC_SITE_URL` | وب | نشانی پایهٔ سایت برای `sitemap.xml` |
| `BACKEND_URL` | وب (فقط در Vercel) | نشانی داخلی سرویس `backend` که با Service Binding تزریق می‌شود؛ آن را دستی تنظیم نکنید |
| `ACCESS_TOKEN_SECRET` | API | کلید امضای access token و تأیید ایمیل |
| `REFRESH_TOKEN_SECRET` | API | کلید امضای لینک بازیابی رمز |
| `SHIPPING_COST_TOMAN` | API | هزینهٔ ثابت و سروری ارسال به تومان (مقدار جایگزین وقتی تنظیمات فروشگاه ثبت نشده باشد) |
| `UPLOAD_DIR` | API | پوشهٔ ذخیرهٔ تصاویر آپلودی (پیش‌فرض `uploads` در ریشهٔ اجرای API) |
| `UPLOAD_PUBLIC_BASE_URL` | API | نشانی عمومی پایهٔ API برای ساخت URL تصاویر آپلودی (پیش‌فرض: پروتکل و Host درخواست؛ در Production پشت Proxy مقدار `https://api.example.com` بدهید) |
| `POSTGRES_PASSWORD` | Compose | گذرواژه دیتابیس توسعه |
