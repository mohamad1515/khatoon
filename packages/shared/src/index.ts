import { z } from "zod";
export const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url().default("postgres://khatoon:khatoon_local@localhost:5432/khatoon"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  ACCESS_TOKEN_SECRET: z.string().min(32).default("dev-only-access-secret-change-before-deployment-123"),
});
export type Environment = z.infer<typeof environmentSchema>;
export const healthResponseSchema = z.object({ status: z.literal("ok"), timestamp: z.iso.datetime() });
export type HealthResponse = z.infer<typeof healthResponseSchema>;
export const registerRequestSchema = z.object({ fullName: z.string().trim().min(2).max(120), email: z.email(), password: z.string().min(10).max(128) });
export const loginRequestSchema = z.object({ email: z.email(), password: z.string().min(1).max(128) });
export const userProfileSchema = z.object({ id: z.uuid(), fullName: z.string(), email: z.email(), emailVerifiedAt: z.iso.datetime().nullable() });
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
export const catalogSubcategorySchema = z.object({
  slug: z.string().min(1),
  categorySlug: z.string().min(1),
  name: z.string().min(1),
  sortOrder: z.number().int(),
});
export const catalogCategorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  tone: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  symbol: z.string().min(1),
  sortOrder: z.number().int(),
  subcategories: z.array(catalogSubcategorySchema),
});
export const catalogProductSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  categorySlug: z.string().min(1),
  categoryName: z.string().min(1),
  subcategorySlug: z.string().min(1),
  subcategoryName: z.string().min(1),
  tone: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  symbol: z.string().min(1),
  priceToman: z.number().int().nonnegative().nullable(),
  weight: z.string().nullable(),
  description: z.string().nullable(),
  imageUrl: z.url().nullable(),
});
export const catalogCategoriesSchema = z.array(catalogCategorySchema);
export const catalogProductsSchema = z.array(catalogProductSchema);
export type CatalogSubcategory = z.infer<typeof catalogSubcategorySchema>;
export type CatalogCategory = z.infer<typeof catalogCategorySchema>;
export type CatalogProduct = z.infer<typeof catalogProductSchema>;
