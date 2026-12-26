# استقرار

این سند در فاز هشتم با توجه به ارائه‌دهنده زیرساخت تکمیل می‌شود.

## اجزای استقرار
- Next.js Frontend
- NestJS API
- PostgreSQL
- Object Storage
- Reverse Proxy / TLS
- Logging و Monitoring

## استقرار روی Vercel (پروژهٔ چندسرویسی)

ریشهٔ مخزن فایل `vercel.json` دارد که هر دو برنامه را به‌صورت یک پروژهٔ Vercel با دو سرویس مستقل مستقر می‌کند:

| سرویس | ریشه | فریم‌ورک | دسترسی عمومی |
|---|---|---|---|
| `backend` | `backend` | `nestjs` | فقط از مسیرهای `/api/*` و `/uploads/*` |
| `frontend` | `frontend` | `nextjs` | مسیرهای دیگر (`/(.*)`) |

- سرویس `frontend` با Service Binding به `backend` وصل است و Vercel نشانی داخلی آن را در زمان اجرا در متغیر `BACKEND_URL` تزریق می‌کند. این متغیر را دستی تنظیم نکنید و در زمان Build در دسترس نیست؛ بنابراین رندرهای سمت سرور در Vercel از `BACKEND_URL` و فراخوانی‌های مرورگر از مسیر هم‌مبدأ `/api/v1` (همان Rewrite عمومی) استفاده می‌کنند.
- `buildCommand` هر سرویس ابتدا `@khatoon/shared` را Build می‌کند، چون `dist` این پکیج در مخزن Commit نمی‌شود.
- هر دو سرویس باید همان ابتدا `pnpm install` ریشهٔ Workspace را انجام دهند؛ نیازی به Root Directory دستی در تنظیمات پروژه نیست.

### متغیرهای محیطی لازم در پروژهٔ Vercel

`DATABASE_URL` (PostgreSQL مدیریت‌شده)، `ACCESS_TOKEN_SECRET`، `REFRESH_TOKEN_SECRET`، `SHIPPING_COST_TOMAN`، `FRONTEND_URL` (مبدأ عمومی سایت برای بررسی Origin در درخواست‌های نوشتاری و CORS)، `NEXT_PUBLIC_SITE_URL` و در صورت نیاز `UPLOAD_PUBLIC_BASE_URL` (مبدأ عمومی سایت). `NEXT_PUBLIC_API_BASE_URL` را در Vercel تنظیم نکنید تا فراخوانی‌های مرورگر هم‌مبدأ بمانند.

### اجرای محلی با Vercel

برای اجرای هم‌زمان سرویس‌ها و تزریق متغیرهای Binding از `vercel dev` استفاده کنید. در `pnpm dev` معمولی، `frontend/next.config.ts` مسیر `/api/*` را فقط در محیط توسعه به `http://localhost:4000` پراکسی می‌کند.

### محدودیت‌های شناخته‌شده در Vercel

- ذخیره‌سازی تصاویر آپلودی روی فایل‌سیستم Function پایدار نیست؛ برای Production باید `uploads` به Object Storage (مثلاً Vercel Blob یا S3) منتقل شود.
- دیتابیس باید PostgreSQL مدیریت‌شده باشد و Migrationها با `pnpm db:migrate` روی همان `DATABASE_URL` اجرا شوند.
- Swagger در مسیر عمومی `/api/docs` در دسترس است؛ در Production باید محدود یا غیرفعال شود.

## CI موجود
گردش‌کار یکپارچهٔ GitHub Actions در `.github/workflows/ci.yml` روی push به `main` و `pull_request` اجرا می‌شود و نصب، typecheck، lint، تست بک‌اند و build همهٔ پکیج‌ها را انجام می‌دهد. اجرای محلی معادل آن با `pnpm verify` و سپس `pnpm build` ممکن است.

## Logging
API لاگ‌های ساختاریافتهٔ HTTP را به‌صورت JSON در stdout می‌نویسد و هر پاسخ هدر `x-request-id` دارد؛ جزئیات در `docs/LOGGING.md`. جمع‌آوری متمرکز لاگ‌ها و مانیتورینگ پس از تعیین زیرساخت استقرار تنظیم می‌شود.

## Health Check
- `GET /api/v1/health/live` برای Liveness و `GET /api/v1/health/ready` برای Readiness (با بررسی اتصال PostgreSQL) استفاده می‌شود.
- `/api/v1/health` پاسخ سریع سازگار با نسخه‌های قبلی است.
- دوره‌های Probe، آستانه‌های هشدار و جزئیات پاسخ‌ها در `docs/MONITORING.md` آمده است.

- ذخیره‌سازی تصاویر آپلودی در Production: پوشهٔ `UPLOAD_DIR` باید روی Volume پایدار یا Object Storage با Backup قرار گیرد؛ سرو استاتیک از مسیر `/uploads/` با `nosniff` انجام می‌شود.

## الزامات
- جداسازی Development، Staging و Production
- مدیریت Secretها در محیط استقرار
- اجرای Migration کنترل‌شده
- Health Check
- Backup خودکار و آزمون بازیابی
- CI برای Lint، Type Check و Test
- CD با امکان Rollback
- HTTPS و تنظیمات امنیتی
