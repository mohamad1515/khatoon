# نقش‌ها و دسترسی‌ها

## نقش‌های پایه
- Guest: کاربر ناشناس
- Customer: مشتری ثبت‌نام‌شده
- Admin: مدیر با Permissionهای محدود
- Super Admin: مدیر ارشد

## نمونه Permissionها
- categories.create / categories.update / categories.delete
- products.read / products.create / products.update / products.delete
- orders.read / orders.update / orders.cancel / orders.refund
- users.read / users.update / users.disable
- reviews.read / reviews.moderate
- questions.read / questions.moderate
- inventory.read / inventory.adjust
- reports.read / reports.export
- audit.read
- content.read / content.update
- settings.read / settings.update
- roles.read / roles.manage

## اصول
- نقش به‌تنهایی جایگزین کنترل Permission نیست.
- کنترل دسترسی در Backend مرجع نهایی است.
- UI فقط برای تجربه کاربری می‌تواند بخش‌های غیرمجاز را مخفی کند.
- دسترسی به منابع باید در سطح مالکیت نیز کنترل شود (مثلاً سفارش متعلق به همان کاربر).
- عملیات مدیریتی حساس باید در Audit Log ثبت شوند.

## ساخت مدیر ارشد اولیه
- ثبت‌نام عمومی فقط نقش `Customer` را تخصیص می‌دهد و API تغییر نقش هم به مجوز `users.update` نیاز دارد؛ پس Bootstrap اولین مدیر از طریق API ممکن نیست.
- دستور `pnpm seed:firstuser` (اسکریپت `backend/src/scripts/seed-first-user.ts`) این خلأ را پر می‌کند: ابتدا `seedAuthorization` را اجرا می‌کند، سپس کاربر را می‌سازد (ایمیل تأییدشده) و در همان تراکنش نقش `Super Admin` را به او می‌دهد.
- ورودی‌ها با `registerRequestSchema` مشترک اعتبارسنجی می‌شوند؛ منبع آن‌ها به‌ترتیب آرگومان خط فرمان (`--name`/`--email`/`--password`)، متغیرهای محیطی `SEED_SUPERADMIN_*` و پرسش تعاملی است.
- دستور idempotent است: اگر ایمیل از قبل وجود داشته باشد، فقط نقش `Super Admin` اضافه می‌شود و نام/رمز عبور بازنویسی نمی‌شود.
- این عملیات چون در سطح CLI و با دسترسی مستقیم دیتابیس انجام می‌شود، در Audit Log ثبت نمی‌شود.
