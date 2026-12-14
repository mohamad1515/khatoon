import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
export const schemaMetadata = pgTable("schema_metadata", { id: uuid("id").defaultRandom().primaryKey(), note: varchar("note", { length: 120 }).notNull(), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull() });
