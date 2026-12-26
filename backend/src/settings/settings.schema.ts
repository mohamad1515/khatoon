import { sql } from "drizzle-orm";
import { boolean, check, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const STORE_SETTINGS_KEY = "store";

export const DEFAULT_ANNOUNCEMENT_TEXT =
  "ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران\nپشتیبانی از ۷ صبح تا ۱۰ شب";
export const DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR = "#263d32";

export const storeSettings = pgTable("store_settings", {
  key: varchar("key", { length: 32 }).primaryKey().default("store"),
  storeName: varchar("store_name", { length: 120 }).notNull().default("خاتون"),
  tagline: varchar("tagline", { length: 200 }),
  shippingCostToman: integer("shipping_cost_toman").notNull().default(0),
  freeShippingThresholdToman: integer("free_shipping_threshold_toman"),
  contactPhone: varchar("contact_phone", { length: 32 }),
  contactEmail: varchar("contact_email", { length: 320 }),
  address: varchar("address", { length: 500 }),
  instagramUrl: varchar("instagram_url", { length: 300 }),
  telegramUrl: varchar("telegram_url", { length: 300 }),
  whatsappUrl: varchar("whatsapp_url", { length: 300 }),
  aboutText: text("about_text"),
  termsText: text("terms_text"),
  isStoreEnabled: boolean("is_store_enabled").notNull().default(true),
  maintenanceMessage: varchar("maintenance_message", { length: 500 }),
  announcementText: text("announcement_text").notNull().default(DEFAULT_ANNOUNCEMENT_TEXT),
  announcementBackgroundColor: varchar("announcement_background_color", { length: 7 })
    .notNull()
    .default(DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR),
  isAnnouncementEnabled: boolean("is_announcement_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("store_settings_singleton", sql`${table.key} = 'store'`),
  check(
    "store_settings_costs_nonnegative",
    sql`${table.shippingCostToman} >= 0 and (${table.freeShippingThresholdToman} is null or ${table.freeShippingThresholdToman} >= 0)`,
  ),
  check(
    "store_settings_announcement_color_format",
    sql`${table.announcementBackgroundColor} ~ '^#[0-9A-Fa-f]{6}$'`,
  ),
]);
