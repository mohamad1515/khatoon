import { sql } from "drizzle-orm";
import { check, index, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { catalogProducts } from "../catalog/catalog.schema";
import { users } from "../users/users.schema";

export const productQuestions = pgTable("product_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  productSlug: varchar("product_slug", { length: 160 }).notNull().references(() => catalogProducts.slug, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  answer: text("answer"),
  status: varchar("status", { length: 16 }).notNull().default("pending"),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("product_questions_product_status_idx").on(table.productSlug, table.status),
  index("product_questions_user_idx").on(table.userId),
  check("product_questions_status_valid", sql`${table.status} in ('pending', 'approved', 'rejected')`),
  check("product_questions_answer_length", sql`${table.answer} is null or (char_length(${table.answer}) between 2 and 1000)`),
]);
