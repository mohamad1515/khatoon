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
