# فاز ۳ — احراز هویت و کاربران

## تصمیم‌های فعلی
- [x] شناسه ورود: ایمیل
- [x] رمز عبور: ۱۰ تا ۱۲۸ کاراکتر
- [x] هش رمز با scrypt داخلی Node و salt تصادفی
- [x] نقش‌های پایه و Permissionها در SQL seed
- [x] access token پانزده‌دقیقه‌ای در cookie HttpOnly، SameSite=Lax؛ Secure در production
- [x] تأیید حساب
- [x] Refresh token و ابطال نشست بلندمدت
- [x] بازیابی رمز

## پیاده‌سازی و بررسی
- [x] Schema کاربران/RBAC و SQL migration
- [x] ثبت‌نام، ورود، خروج و پروفایل JWT
- [x] فرم‌های وب به API متصل شدند
- [x] PostgreSQL محلی بالا آمد و Auth flow بررسی شد: register/login 201، profile معتبر، logout 201
- [x] unauthenticated `/me` پاسخ 401
- [x] صفحات storefront/login/register پاسخ HTTP 200
- [x] Build، typecheck و lint موفق
- [x] همگام‌سازی metadata قدیمی Drizzle برای `pnpm db:migrate` دیتابیس‌های تازه
- [x] رفع خطای ثبت‌نام: ساخت نشست refresh داخل همان تراکنش کاربر (رفع FK violation و خطای 500)
- [x] خروج از حساب در UI: دکمهٔ «خروج از حساب» در صفحهٔ حساب، فراخوانی `POST /api/v1/auth/logout`، پاک‌سازی سبد/علاقه‌مندی محلی با `resetShopState` و بازگشت به صفحهٔ اصلی + تست E2E
