ALTER TABLE "catalog_products" ADD COLUMN "ingredients" text;
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "allergens" text;
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "storage_instructions" text;
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "usage_instructions" text;
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "shelf_life" varchar(120);
