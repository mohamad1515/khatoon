import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const campaignBanners = pgTable("campaign_banners", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  subtitle: varchar("subtitle", { length: 400 }),
  imageUrl: varchar("image_url", { length: 500 }),
  linkUrl: varchar("link_url", { length: 500 }),
  linkLabel: varchar("link_label", { length: 80 }),
  placement: varchar("placement", { length: 40 }).notNull(),
  tone: varchar("tone", { length: 7 }),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("campaign_banners_placement_order_idx").on(table.placement, table.sortOrder),
  index("campaign_banners_active_idx").on(table.isActive),
  check("campaign_banners_sort_order_nonnegative", sql`${table.sortOrder} >= 0`),
  check("campaign_banners_placement_valid", sql`${table.placement} in ('home-strip', 'home-campaign')`),
  check("campaign_banners_tone_format", sql`${table.tone} is null or ${table.tone} ~ '^#[0-9A-Fa-f]{6}$'`),
  check(
    "campaign_banners_window_valid",
    sql`${table.startsAt} is null or ${table.endsAt} is null or ${table.endsAt} > ${table.startsAt}`,
  ),
]);
