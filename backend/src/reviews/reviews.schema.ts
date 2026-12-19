import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { catalogProducts } from "../catalog/catalog.schema";
import { users } from "../users/users.schema";

export const productReviews = pgTable("product_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  productSlug: varchar("product_slug", { length: 160 }).notNull().references(() => catalogProducts.slug, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  status: varchar("status", { length: 16 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("product_reviews_product_user_unique").on(table.productSlug, table.userId),
  index("product_reviews_product_status_idx").on(table.productSlug, table.status),
  index("product_reviews_user_idx").on(table.userId),
  check("product_reviews_rating_range", sql`${table.rating} between 1 and 5`),
  check("product_reviews_status_valid", sql`${table.status} in ('pending', 'approved', 'rejected')`),
]);
