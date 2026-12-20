# استقرار

این سند در فاز هشتم با توجه به ارائه‌دهنده زیرساخت تکمیل می‌شود.

## اجزای استقرار
- Next.js Frontend
- NestJS API
- PostgreSQL
- Object Storage
- Reverse Proxy / TLS
- Logging و Monitoring

## CI موجود
گردش‌کار یکپارچهٔ GitHub Actions در `.github/workflows/ci.yml` روی push به `main` و `pull_request` اجرا می‌شود و نصب، typecheck، lint، تست بک‌اند و build همهٔ پکیج‌ها را انجام می‌دهد. اجرای محلی معادل آن با `pnpm verify` و سپس `pnpm build` ممکن است.

## Logging
API لاگ‌های ساختاریافتهٔ HTTP را به‌صورت JSON در stdout می‌نویسد و هر پاسخ هدر `x-request-id` دارد؛ جزئیات در `docs/LOGGING.md`. جمع‌آوری متمرکز لاگ‌ها و مانیتورینگ پس از تعیین زیرساخت استقرار تنظیم می‌شود.

## الزامات
- جداسازی Development، Staging و Production
- مدیریت Secretها در محیط استقرار
- اجرای Migration کنترل‌شده
- Health Check
- Backup خودکار و آزمون بازیابی
- CI برای Lint، Type Check و Test
- CD با امکان Rollback
- HTTPS و تنظیمات امنیتی
