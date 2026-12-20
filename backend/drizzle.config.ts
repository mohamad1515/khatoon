import "./src/load-env";
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: [
    "./src/db/schema.ts",
    "./src/users/users.schema.ts",
    "./src/roles/roles.schema.ts",
    "./src/roles/permissions.schema.ts",
    "./src/catalog/catalog.schema.ts",
    "./src/cart/cart.schema.ts",
    "./src/orders/orders.schema.ts",
    "./src/auth/auth-session.schema.ts",
    "./src/reviews/reviews.schema.ts",
    "./src/questions/questions.schema.ts",
    "./src/audit/audit-log.schema.ts",
    "./src/settings/settings.schema.ts",
    "./src/content/content.schema.ts",
  ],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://khatoon:khatoon_local@localhost:5432/khatoon",
  },
});
