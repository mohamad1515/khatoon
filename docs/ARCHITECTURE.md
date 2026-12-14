# معماری فنی

## نمای کلی

```text
Next.js (Storefront / User Panel / Admin UI)
                 |
             REST / JSON
                 |
          NestJS Application
                 |
             Drizzle ORM
                 |
             PostgreSQL
```

سرویس‌های جانبی قابل اتصال:
- Object Storage برای تصاویر و فایل‌ها
- Email/SMS Provider برای اطلاع‌رسانی
- Payment Provider برای پرداخت
- Cache/Queue در صورت نیاز عملیاتی

## Frontend
- Next.js App Router
- TypeScript
- Tailwind CSS
- Zod و React Hook Form
- TanStack Query برای Server State و REST
- مدیریت State محلی فقط در صورت نیاز

## Backend
- NestJS با ماژول‌های دامنه‌محور
- Controllers برای HTTP
- Services برای منطق کاربردی
- Drizzle برای دسترسی داده
- Guards/Policies برای مجوزها
- DTO/Schema Validation در مرز ورودی

## Shared Package
قراردادهای مشترک، Typeها و Zod Schemaهای مستقل از فریم‌ورک در `packages/shared` نگهداری شوند. اعتبارسنجی Backend باید مستقل و قطعی باشد و به اعتبارسنجی مرورگر اتکا نکند.

## Apollo
در REST خالص، Apollo Client کاربرد طبیعی ندارد. برای درخواست‌های REST از TanStack Query استفاده شود. افزودن GraphQL/Apollo فقط با تصمیم معماری مستند و نیاز واقعی مجاز است.

## ساختار دامنه‌ای پیشنهادی Backend
- auth
- users
- roles
- permissions
- addresses
- catalog
- categories
- brands
- inventory
- wishlists
- carts
- reviews
- questions
- coupons
- orders
- payments
- shipments
- notifications
- content
- reports
- settings
- audit-logs

## اصول داده و تراکنش
- مبالغ با نوع Decimal دقیق ذخیره شوند.
- Order Item باید Snapshot نام، SKU، قیمت و مشخصات محصول را نگهداری کند.
- وضعیت پرداخت از وضعیت سفارش جدا باشد.
- رزرو و کسر موجودی باید اتمیک و قابل ردیابی باشد.
- عملیات حساس مالی با Transaction و کنترل هم‌زمانی انجام شود.
- تغییرات Schema فقط با Migration نسخه‌بندی‌شده انجام شوند.
