# راهنمای راه‌اندازی

## پیش‌نیاز
- Node.js 22.12 یا جدیدتر
- pnpm 10
- Docker Desktop و Docker Compose

## اجرا
1. فایل `.env.example` را به `.env` کپی و در صورت نیاز ویرایش کنید.
2. `pnpm install`
3. Docker Desktop را اجرا کنید، سپس `docker compose up -d postgres`.
4. `pnpm db:migrate`
5. `pnpm dev`
6. فروشگاه: `http://localhost:3000`، سلامت API: `http://localhost:4000/api/v1/health`، مستندات API: `http://localhost:4000/api/docs`.

برنامهٔ API و migrationها فایل `.env` را هم در پوشهٔ `backend` و هم در ریشهٔ مخزن پیدا می‌کنند.

برای تولید migration از `pnpm db:generate` استفاده کنید. اگر Docker در دسترس نیست، صفحه و API سلامت بالا می‌آیند، اما عملیات داده‌ای کار نخواهند کرد.
