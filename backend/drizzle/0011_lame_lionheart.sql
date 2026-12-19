CREATE TABLE "product_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_slug" varchar(160) NOT NULL,
	"user_id" uuid NOT NULL,
	"question" text NOT NULL,
	"answer" text,
	"status" varchar(16) DEFAULT 'pending' NOT NULL,
	"answered_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_questions_status_valid" CHECK ("product_questions"."status" in ('pending', 'approved', 'rejected')),
	CONSTRAINT "product_questions_answer_length" CHECK ("product_questions"."answer" is null or (char_length("product_questions"."answer") between 2 and 1000))
);
--> statement-breakpoint
ALTER TABLE "product_questions" ADD CONSTRAINT "product_questions_product_slug_catalog_products_slug_fk" FOREIGN KEY ("product_slug") REFERENCES "public"."catalog_products"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_questions" ADD CONSTRAINT "product_questions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_questions_product_status_idx" ON "product_questions" USING btree ("product_slug","status");--> statement-breakpoint
CREATE INDEX "product_questions_user_idx" ON "product_questions" USING btree ("user_id");--> statement-breakpoint
INSERT INTO "permissions" ("key") VALUES ('questions.read'), ('questions.moderate') ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."name" IN ('Admin', 'Super Admin') AND p."key" IN ('questions.read', 'questions.moderate')
ON CONFLICT ("role_id", "permission_id") DO NOTHING;