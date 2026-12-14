CREATE TABLE "catalog_categories" (
	"slug" varchar(120) PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"tone" varchar(7) NOT NULL,
	"symbol" varchar(16) NOT NULL,
	"sort_order" integer NOT NULL,
	CONSTRAINT "catalog_categories_tone_format" CHECK ("tone" ~ '^#[0-9A-Fa-f]{6}$')
);
--> statement-breakpoint
CREATE TABLE "catalog_subcategories" (
	"slug" varchar(120) PRIMARY KEY NOT NULL,
	"category_slug" varchar(120) NOT NULL,
	"name" varchar(120) NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "catalog_subcategories" ADD CONSTRAINT "catalog_subcategories_category_slug_catalog_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."catalog_categories"("slug") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "catalog_subcategories_category_order_idx" ON "catalog_subcategories" USING btree ("category_slug","sort_order");
--> statement-breakpoint
CREATE TABLE "catalog_products" (
	"slug" varchar(160) PRIMARY KEY NOT NULL,
	"name" varchar(160) NOT NULL,
	"subcategory_slug" varchar(120) NOT NULL,
	"price_toman" integer,
	"weight" varchar(80),
	"description" text,
	"image_url" text,
	"is_published" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "catalog_products_price_toman_nonnegative" CHECK ("price_toman" >= 0)
);
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD CONSTRAINT "catalog_products_subcategory_slug_catalog_subcategories_slug_fk" FOREIGN KEY ("subcategory_slug") REFERENCES "public"."catalog_subcategories"("slug") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "catalog_products_subcategory_order_idx" ON "catalog_products" USING btree ("subcategory_slug","sort_order");
