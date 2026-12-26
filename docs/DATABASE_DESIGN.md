# طراحی اولیه دیتابیس

## هویت و دسترسی — پیاده‌سازی اولیه
- `users`: شناسه UUID، نام، ایمیل یکتا، password hash، زمان تأیید ایمیل و زمان‌های ایجاد/به‌روزرسانی
- `roles`: نام نقش یکتا
- `permissions`: کلید مجوز یکتا
- `user_roles`: تخصیص یکتای نقش به کاربر با کلید مرکب
- `role_permissions`: تخصیص یکتای مجوز به نقش با کلید مرکب

سیاست نشست، توکن‌ها و فرایند تأیید حساب پیش از اضافه‌شدن به Schema نیازمند تصمیم محصول است.

## نظرات و امتیاز محصولات — پیاده‌سازی فاز ۵
- `product_reviews`: شناسه UUID، `product_slug` ارجاع به محصول، `user_id` ارجاع به کاربر، امتیاز ۱ تا ۵، متن نظر، وضعیت `pending`/`approved`/`rejected` و زمان‌های ایجاد/به‌روزرسانی
- هر کاربر برای هر محصول فقط یک نظر دارد (unique index روی `product_slug` و `user_id`)
- index روی `(product_slug, status)` برای فهرست عمومی نظرات تأییدشده
- قیدهای CHECK برای بازهٔ امتیاز و وضعیت‌های مجاز

## پرسش و پاسخ محصولات — پیاده‌سازی فاز ۵
- `product_questions`: شناسه UUID، `product_slug` ارجاع به محصول، `user_id` ارجاع به کاربر، متن `question`، `answer` اختیاری، وضعیت `pending`/`approved`/`rejected`، `answered_at` اختیاری و زمان‌های ایجاد/به‌روزرسانی
- index روی `(product_slug, status)` برای فهرست عمومی پرسش‌های تأییدشده و index روی `user_id`
- قیدهای CHECK برای وضعیت‌های مجاز و طول پاسخ (۲ تا ۱۰۰۰ کاراکتر در صورت وجود)
- مجوزهای `questions.read` و `questions.moderate` در migration به Admin و Super Admin داده می‌شوند

## گزارش تغییرات مدیریتی — پیاده‌سازی فاز ۷
- `admin_audit_logs`: شناسه UUID، `actor_id` ارجاع اختیاری به کاربر (با حذف کاربر `null` می‌شود)، snapshot نام و ایمیل کاربر مدیر، کلید عملیات (`action`)، نوع و شناسهٔ موجودیت (`entity_type`، `entity_id`)، شرح عملیات (`summary`) و زمان ایجاد
- index روی `created_at` برای فهرست صفحه‌بندی‌شده و index روی `action`
- قید CHECK برای حداقل طول `action` و `summary`
- مجوز `audit.read` در migration به Admin و Super Admin داده می‌شود

## محتوای بنرهای کمپین — پیاده‌سازی فاز ۷
- `campaign_banners`: شناسه UUID، عنوان، زیرعنوان، `image_url`، `link_url`، `link_label`، جایگاه (`home-strip`/`home-campaign`)، رنگ اختیاری `tone`، `sort_order`، وضعیت فعال، بازهٔ نمایش `starts_at`/`ends_at` و زمان‌های ایجاد/به‌روزرسانی
- index روی `(placement, sort_order)` و `is_active`؛ قیدهای CHECK برای جایگاه معتبر، فرمت رنگ، ترتیب نامنفی و بازهٔ زمانی معتبر
- مجوزهای `content.read`/`content.update` در migration به Admin و Super Admin داده می‌شوند

## تنظیمات فروشگاه — پیاده‌سازی فاز ۷
- `store_settings`: جدول تک‌سطری با کلید ثابت `store`، نام و شعار فروشگاه، `shipping_cost_toman` و آستانهٔ اختیاری `free_shipping_threshold_toman`، اطلاعات تماس/نشانی، نشانی شبکه‌های اجتماعی، متن دربارهٔ ما/قوانین، وضعیت فروش (`is_store_enabled`)، پیام حالت تعمیر و تنظیمات نوار اطلاع‌رسانی (`announcement_text` چندخطی، `announcement_background_color` با قید قالب `#RRGGBB` و `is_announcement_enabled`)
- قید CHECK برای تک‌سطری بودن (کلید فقط `store`) و نامنفی بودن هزینه‌ها
- API مدیریتی با `settings.read`/`settings.update` و API عمومی برای ویترین

## سایر حوزه‌ها
- نشست/refresh_tokens و addresses
- کاتالوگ، موجودی، تعاملات، سفارش و محتوا مطابق فهرست زیرساختی ادامه خواهند یافت.
