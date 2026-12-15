import { boolean, check, integer, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "../users/users.schema";
import { catalogProducts } from "../catalog/catalog.schema";

export const addresses = pgTable("addresses", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientName: varchar("recipient_name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  province: varchar("province", { length: 80 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  postalCode: varchar("postal_code", { length: 20 }).notNull(),
  addressLine: text("address_line").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const inventoryItems = pgTable("inventory_items", {
  productSlug: varchar("product_slug", { length: 160 }).primaryKey().references(() => catalogProducts.slug, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(0),
  reservedQuantity: integer("reserved_quantity").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("inventory_quantity_nonnegative", sql`${table.quantity} >= 0`),
  check("inventory_reserved_nonnegative", sql`${table.reservedQuantity} >= 0`),
]);

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: varchar("order_number", { length: 32 }).notNull().unique(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  addressId: uuid("address_id").references(() => addresses.id, { onDelete: "set null" }),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  paymentStatus: varchar("payment_status", { length: 32 }).notNull().default("unpaid"),
  subtotalToman: integer("subtotal_toman").notNull(),
  discountToman: integer("discount_toman").notNull().default(0),
  couponCode: varchar("coupon_code", { length: 40 }),
  shippingCostToman: integer("shipping_cost_toman").notNull().default(0),
  totalToman: integer("total_toman").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("orders_amounts_nonnegative", sql`${table.subtotalToman} >= 0 and ${table.shippingCostToman} >= 0 and ${table.totalToman} >= 0`),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productSlug: varchar("product_slug", { length: 160 }).notNull(),
  productName: varchar("product_name", { length: 160 }).notNull(),
  weight: varchar("weight", { length: 80 }),
  unitPriceToman: integer("unit_price_toman").notNull(),
  quantity: integer("quantity").notNull(),
  lineTotalToman: integer("line_total_toman").notNull(),
}, (table) => [
  check("order_items_valid", sql`${table.unitPriceToman} >= 0 and ${table.quantity} between 1 and 99 and ${table.lineTotalToman} >= 0`),
]);

export const shipments = pgTable("shipments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().unique().references(() => orders.id, { onDelete: "cascade" }),
  carrier: varchar("carrier", { length: 120 }),
  trackingNumber: varchar("tracking_number", { length: 120 }),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  shippedAt: timestamp("shipped_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const paymentAttempts = pgTable("payment_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  provider: varchar("provider", { length: 80 }).notNull(),
  providerReference: varchar("provider_reference", { length: 160 }).unique(),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  amountToman: integer("amount_toman").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [check("payment_attempt_amount_nonnegative", sql`${table.amountToman} >= 0`)]);

export const coupons = pgTable("coupons", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  discountType: varchar("discount_type", { length: 16 }).notNull(),
  discountValue: integer("discount_value").notNull(),
  minimumSubtotalToman: integer("minimum_subtotal_toman").notNull().default(0),
  maximumDiscountToman: integer("maximum_discount_toman"),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").notNull().default(0),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("coupons_values_valid", sql`${table.discountValue} >= 0 and ${table.minimumSubtotalToman} >= 0 and ${table.usedCount} >= 0`),
]);
