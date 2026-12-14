import { check, integer, pgTable, primaryKey, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "../users/users.schema";
import { catalogProducts } from "../catalog/catalog.schema";

export const carts = pgTable("carts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  cartId: uuid("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
  productSlug: varchar("product_slug", { length: 160 }).notNull().references(() => catalogProducts.slug, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.cartId, table.productSlug] }),
  check("cart_items_quantity_valid", sql`${table.quantity} between 1 and 99`),
]);

export const wishlists = pgTable("wishlists", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productSlug: varchar("product_slug", { length: 160 }).notNull().references(() => catalogProducts.slug, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.productSlug] })]);
