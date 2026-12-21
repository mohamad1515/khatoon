# لاگ‌گیری

## لاگ درخواست‌های HTTP
هر درخواست به API یک شناسهٔ درخواست دریافت می‌کند (`x-request-id`). اگر کلاینت این هدر را با مقدار ایمن (حداکثر ۱۰۰ کاراکتر از `A-Za-z0-9._-`) بفرستد حفظ می‌شود؛ در غیر این صورت شناسهٔ تصادفی تولید و در هدر پاسخ برگردانده می‌شود.

در پایان هر درخواست، یک خط JSON در خروجی استاندارد (stdout) ثبت می‌شود:

```json
{"level":"info","type":"http_request","timestamp":"2026-12-20T10:00:00.000Z","requestId":"...","method":"GET","path":"/api/v1/products","status":200,"durationMs":13}
```

از ثبت هدرها، Cookie، بدنهٔ درخواست و پارامترهای Query خودداری می‌شود تا Token و دادهٔ حساس وارد لاگ نشوند. مسیرها به ۲۰۰ کاراکتر محدود می‌شوند.

## خطاهای سرور
خطاهای غیرمنتظره (غیر از `HttpException`) با سطح `error` و بدون پیام یا Stack Trace ثبت می‌شوند:

```json
{"level":"error","type":"server_error","timestamp":"...","requestId":"...","method":"POST","path":"/api/v1/orders","status":500,"errorName":"TypeError"}
```

پاسخ خطا به کلاینت همچنان پیام امن «خطای داخلی سرور» است.

## پیاده‌سازی و تست
- قواعد خالص در `backend/src/logging/logging-rules.ts`
- میان‌افزار درخواست در `backend/src/logging/request-logging.middleware.ts` و اتصال در `main.ts`
- فیلتر خطای امن در `backend/src/safe-exception.filter.ts`
- تست واحد: `backend/test/logging/logging-rules.test.cjs`
- Endpointهای سلامت (`/api/v1/health`, `/health/live`, `/health/ready`) و هشدارهای پیشنهادی در `docs/MONITORING.md`.
- جمع‌آوری متمرکز لاگ‌ها (Log Aggregation) و مانیتورینگ در محیط استقرار پس از انتخاب زیرساخت انجام می‌شود.
