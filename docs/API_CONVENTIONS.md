# قراردادهای REST API

## نسخه‌بندی
مسیر پایه پیشنهادی: `/api/v1`

## قواعد عمومی
- منابع با نام جمع و kebab-case نام‌گذاری شوند.
- از HTTP Method متناسب استفاده شود.
- ورودی‌ها در Backend اعتبارسنجی شوند.
- Pagination، Filtering و Sorting قرارداد ثابت داشته باشند.
- تاریخ‌ها در قالب ISO 8601 و ترجیحاً UTC باشند.

## نمونه مسیرها
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/products`
- `GET /api/v1/products/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/me`
- `GET /api/v1/me/orders`
- `GET /api/v1/me/wishlist`
- `PATCH /api/v1/me/addresses/:id`
- `DELETE /api/v1/me/addresses/:id`
- `POST /api/v1/cart/items`
- `POST /api/v1/orders`
- `GET /api/v1/admin/catalog/products`
- `POST /api/v1/admin/catalog/products`
- `PATCH /api/v1/admin/catalog/products/:slug`
- `DELETE /api/v1/admin/catalog/products/:slug`
- `POST /api/v1/admin/catalog/categories`
- `PUT /api/v1/admin/catalog/categories/:slug`
- `POST /api/v1/admin/catalog/subcategories`
- `PUT /api/v1/admin/catalog/subcategories/:slug`
- `GET /api/v1/admin/orders`
- `PATCH /api/v1/admin/orders/:id/status`
- `GET /api/v1/admin/reports/summary`
- `GET /api/v1/admin/reports/dashboard`
- `GET /api/v1/admin/audit-logs`
- `GET /api/v1/products/:slug/reviews`
- `POST /api/v1/products/:slug/reviews`
- `GET /api/v1/admin/reviews`
- `PATCH /api/v1/admin/reviews/:id/status`
- `GET /api/v1/admin/settings`
- `PATCH /api/v1/admin/settings`
- `GET /api/v1/settings/public`
- `GET /api/v1/banners`
- `GET /api/v1/admin/banners`
- `POST /api/v1/admin/banners`
- `PATCH /api/v1/admin/banners/:id`
- `DELETE /api/v1/admin/banners/:id`
- `POST /api/v1/admin/uploads/image`

`GET /api/v1/admin/reports/dashboard` requires `reports.read` and returns `summary` (user/order/revenue/pending/low-stock counts), `pendingReviewCount`, `pendingQuestionCount`, `salesTrend` (14 UTC days of `{ date, revenueToman, orderCount }` including zero days), `orderStatuses` (canonical status sequence with zero-filled counts) and `recentOrders` (latest five orders with customer name).

`GET /api/v1/admin/audit-logs` requires `audit.read` and accepts `page` (default 1) and `limit` (default 25, max 100). It returns `{ logs, total, page, limit }` ordered newest first; each log stores the acting admin's name and email snapshot, `action`, `entityType`, `entityId`, `summary` and `createdAt`. Sensitive admin mutations (user roles, coupons, order status, catalog products/categories/subcategories, review and question moderation/answers) are recorded automatically.

`GET /api/v1/admin/settings` requires `settings.read` and returns the singleton store settings row (store name/tagline, shipping cost and free-shipping threshold, contact/address/social links, maintenance state, about/terms text, and the announcement bar text/background color/enabled flag). `PATCH /api/v1/admin/settings` requires `settings.update`, validates a partial payload without resetting untouched fields, and records a `settings.update` audit entry. `GET /api/v1/settings/public` exposes only public store information (name, tagline, contact, social links, shipping cost/threshold, maintenance notice, about/terms text, and announcement bar settings) for the storefront.

`GET /api/v1/banners` returns active campaign banners within their `startsAt`/`endsAt` window, ordered by `sortOrder`, and accepts an optional `placement` filter (`home-strip` or `home-campaign`). `GET /api/v1/admin/banners` requires `content.read` and returns every banner. `POST /api/v1/admin/banners`, `PATCH /api/v1/admin/banners/:id`, and `DELETE /api/v1/admin/banners/:id` require `content.update`, validate partial updates without resetting untouched fields, enforce `endsAt` after `startsAt`, and record `banner.create`/`banner.update`/`banner.delete` audit entries.

`POST /api/v1/admin/uploads/image` accepts `multipart/form-data` with a `file` field, requires authentication plus `products.update` or `content.update` (permission checks accept any of the listed keys), and validates JPEG, PNG, or WebP files up to 2 MB including their magic-byte signature. Files are stored under `UPLOAD_DIR` with a random filename and returned as `{ url, fileName, sizeBytes, mimeType }`; the returned URL uses `UPLOAD_PUBLIC_BASE_URL` when it is set and otherwise the request protocol/host. The API serves files from `/uploads/<fileName>` with `X-Content-Type-Options: nosniff`. Invalid, empty, oversized, or mismatched files are rejected with `400`/`413`.

`GET /api/v1/products/:slug/reviews` returns approved reviews with the author's display name, verified-purchase flag, and rating summary (`count` and `averageRating`) for a published product. `POST /api/v1/products/:slug/reviews` requires authentication and an order that contains the product and is not cancelled; each buyer can submit one review per product and it stays `pending` until moderation. `GET /api/v1/admin/reviews` requires `reviews.read` and `PATCH /api/v1/admin/reviews/:id/status` requires `reviews.moderate` with `status` in `pending`, `approved`, or `rejected`.

`GET /api/v1/admin/orders` requires `orders.read` and returns orders with customer contact details, the saved delivery address, item snapshots, and shipment information. Updating status through `PATCH /api/v1/admin/orders/:id/status` requires `orders.update` and enforces the transitions and payment rules described below.

`GET /api/v1/me/addresses` returns the authenticated user's addresses with the default address first. `POST /api/v1/me/addresses` creates an address and, when it is marked default, clears the previous default. `PATCH /api/v1/me/addresses/:id` validates a partial payload without resetting untouched fields, enforces ownership, and keeps a single default address. `DELETE /api/v1/me/addresses/:id` enforces ownership and, when the default address is removed, promotes the most recently created remaining address to default.

## Pagination
پارامترهای پیشنهادی:
- `page`
- `limit`
- `sort`
- `order`
- `search`

حداکثر `limit` باید در Backend محدود شود.

## خطاها
ساختار خطا باید یکپارچه باشد و شامل کد قابل اتکا، پیام امن و جزئیات اعتبارسنجی در صورت نیاز باشد. Stack Trace و جزئیات داخلی در Production افشا نشوند.

## امنیت
- Authentication و Authorization برای هر Endpoint بررسی شود.
- درخواست‌های حساس Rate Limit داشته باشند.
- قیمت، تخفیف و موجودی از داده ارسالی کلاینت پذیرفته نشوند.
- عملیات پرداخت با شناسه‌های امن و تأیید سمت سرور انجام شوند.
- هر پاسخ هدر `x-request-id` دارد و لاگ درخواست‌ها به‌صورت JSON و بدون Query/هدر/بدنهٔ حساس ثبت می‌شود (جزئیات در `docs/LOGGING.md`).

## وضعیت سفارش
- گذارهای مجاز: `pending → confirmed → preparing → shipped → delivered`.
- سفارش‌های `pending`، `confirmed` و `preparing` را می‌توان لغو کرد؛ سفارش لغوشده یا تحویل‌شده terminal است.
- ارسال یا تحویل فقط پس از تأیید پرداخت مجاز است.
- لغو سفارش پرداخت‌شده فقط پس از ثبت بازپرداخت مجاز است.
## Authentication و کاربران

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/me`
- `PATCH /api/v1/me`
- `GET /api/v1/me/addresses`
## احراز هویت (وضعیت فعلی)

- `POST /api/v1/auth/register`: ساخت Customer با رمز هش‌شده و cookie نشست
- `POST /api/v1/auth/login`: ورود با ایمیل و رمز
- `POST /api/v1/auth/logout`: حذف cookie نشست
- `GET /api/v1/auth/me`: دریافت پروفایل با JWT معتبر

Access token فعلی ۱۵ دقیقه عمر دارد و در cookie HttpOnly، SameSite=Lax و Secure در production قرار می‌گیرد. Refresh token در cookie جداگانه با عمر ۳۰ روز نگهداری و هنگام refresh چرخانده می‌شود. تأیید ایمیل و بازیابی رمز با توکن امضاشده پیاده شده‌اند؛ ارسال ایمیل واقعی به Provider ایمیل متصل نیست.
## دسته‌بندی
- `GET /api/v1/products` فهرست مرتب‌شدهٔ کالاهای منتشرشده را برمی‌گرداند.
- `GET /api/v1/categories` دسته‌های مرتب‌شده را همراه با زیرمجموعه‌های هر دسته برمی‌گرداند.

فهرست محصولات باید `search`، `category`، `page`، `limit`، `sort` و `order` را بپذیرد. وزن بسته، وضعیت موجودی، اطلاعات نگهداری و ترکیبات فقط از دادهٔ ثبت‌شدهٔ محصول برگردانده شوند.

قیمت پاسخ محصول در `priceToman` و وزن در `weight` ارائه می‌شوند؛ هر دو تا ثبت مقدار واقعی nullable هستند. کالاهای بدون قیمت در ویترین معرفی می‌شوند، اما قابل افزودن به سبد نیستند.
