import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
export const catalogCategories = pgTable("catalog_categories", {
  slug: varchar("slug", { length: 120 }).primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  tone: varchar("tone", { length: 7 }).notNull(),
  symbol: varchar("symbol", { length: 16 }).notNull(),
  sortOrder: integer("sort_order").notNull(),
}, (table) => [check("catalog_categories_tone_format", sql`${table.tone} ~ '^#[0-9A-Fa-f]{6}$'`)]);

export const catalogSubcategories = pgTable("catalog_subcategories", {
  slug: varchar("slug", { length: 120 }).primaryKey(),
  categorySlug: varchar("category_slug", { length: 120 }).notNull().references(() => catalogCategories.slug, { onDelete: "cascade" }),
  name: varchar("name", { length: 120 }).notNull(),
  sortOrder: integer("sort_order").notNull(),
}, (table) => [index("catalog_subcategories_category_order_idx").on(table.categorySlug, table.sortOrder)]);

export const catalogProducts = pgTable("catalog_products", {
  slug: varchar("slug", { length: 160 }).primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  subcategorySlug: varchar("subcategory_slug", { length: 120 }).notNull().references(() => catalogSubcategories.slug, { onDelete: "restrict" }),
  priceToman: integer("price_toman"),
  weight: varchar("weight", { length: 80 }),
  description: text("description"),
  imageUrl: text("image_url"),
  ingredients: text("ingredients"),
  allergens: text("allergens"),
  storageInstructions: text("storage_instructions"),
  usageInstructions: text("usage_instructions"),
  shelfLife: varchar("shelf_life", { length: 120 }),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("catalog_products_subcategory_order_idx").on(table.subcategorySlug, table.sortOrder),
  check("catalog_products_price_toman_nonnegative", sql`${table.priceToman} >= 0`),
]);
