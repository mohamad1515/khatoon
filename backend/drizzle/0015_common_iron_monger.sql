ALTER TABLE "store_settings" ADD COLUMN "announcement_text" text DEFAULT 'ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران
پشتیبانی از ۷ صبح تا ۱۰ شب' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "announcement_background_color" varchar(7) DEFAULT '#263d32' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "is_announcement_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD CONSTRAINT "store_settings_announcement_color_format" CHECK ("store_settings"."announcement_background_color" ~ '^#[0-9A-Fa-f]{6}$');