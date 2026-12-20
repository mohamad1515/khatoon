CREATE TABLE "campaign_banners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(160) NOT NULL,
	"subtitle" varchar(400),
	"image_url" varchar(500),
	"link_url" varchar(500),
	"link_label" varchar(80),
	"placement" varchar(40) NOT NULL,
	"tone" varchar(7),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campaign_banners_sort_order_nonnegative" CHECK ("campaign_banners"."sort_order" >= 0),
	CONSTRAINT "campaign_banners_placement_valid" CHECK ("campaign_banners"."placement" in ('home-strip', 'home-campaign')),
	CONSTRAINT "campaign_banners_tone_format" CHECK ("campaign_banners"."tone" is null or "campaign_banners"."tone" ~ '^#[0-9A-Fa-f]{6}$'),
	CONSTRAINT "campaign_banners_window_valid" CHECK ("campaign_banners"."starts_at" is null or "campaign_banners"."ends_at" is null or "campaign_banners"."ends_at" > "campaign_banners"."starts_at")
);
--> statement-breakpoint
CREATE INDEX "campaign_banners_placement_order_idx" ON "campaign_banners" USING btree ("placement","sort_order");--> statement-breakpoint
CREATE INDEX "campaign_banners_active_idx" ON "campaign_banners" USING btree ("is_active");--> statement-breakpoint
INSERT INTO "permissions" ("key") VALUES ('content.read'), ('content.update') ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."name" IN ('Admin', 'Super Admin') AND p."key" IN ('content.read', 'content.update')
ON CONFLICT ("role_id", "permission_id") DO NOTHING;