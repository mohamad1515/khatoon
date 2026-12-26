import { z } from "zod";
export const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url().default("postgres://khatoon:khatoon_local@localhost:5432/khatoon"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  ACCESS_TOKEN_SECRET: z.string().min(32).default("dev-only-access-secret-change-before-deployment-123"),
  REFRESH_TOKEN_SECRET: z.string().min(32).default("dev-only-refresh-secret-change-before-deployment-123"),
  SHIPPING_COST_TOMAN: z.coerce.number().int().min(0).default(0),
  UPLOAD_DIR: z.string().trim().optional(),
  UPLOAD_PUBLIC_BASE_URL: z.string().trim().optional(),
});
export type Environment = z.infer<typeof environmentSchema>;
export const healthResponseSchema = z.object({ status: z.literal("ok"), timestamp: z.iso.datetime() });
export type HealthResponse = z.infer<typeof healthResponseSchema>;
export const healthReadinessSchema = z.object({
  status: z.enum(["ok", "error"]),
  database: z.enum(["up", "down"]),
  timestamp: z.iso.datetime(),
  uptimeSeconds: z.number().nonnegative(),
});
export type HealthReadiness = z.infer<typeof healthReadinessSchema>;
export const registerRequestSchema = z.object({ fullName: z.string().trim().min(2).max(120), email: z.email(), password: z.string().min(10).max(128) });
export const loginRequestSchema = z.object({ email: z.email(), password: z.string().min(1).max(128) });
export const userProfileSchema = z.object({ id: z.uuid(), fullName: z.string(), email: z.email(), emailVerifiedAt: z.iso.datetime().nullable() });
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export const forgotPasswordRequestSchema = z.object({ email: z.email() });
export const resetPasswordRequestSchema = z.object({ token: z.string().min(20), password: z.string().min(10).max(128) });
export const verifyEmailRequestSchema = z.object({ token: z.string().min(20) });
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
  ingredients: z.string().nullable().optional(),
  allergens: z.string().nullable().optional(),
  storageInstructions: z.string().nullable().optional(),
  usageInstructions: z.string().nullable().optional(),
  shelfLife: z.string().nullable().optional(),
});
export const catalogCategoriesSchema = z.array(catalogCategorySchema);
export const catalogProductsSchema = z.array(catalogProductSchema);
export type CatalogSubcategory = z.infer<typeof catalogSubcategorySchema>;
export type CatalogCategory = z.infer<typeof catalogCategorySchema>;
export type CatalogProduct = z.infer<typeof catalogProductSchema>;
export const catalogProductsQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  categorySlug: z.string().trim().max(120).optional(),
  subcategorySlug: z.string().trim().max(120).optional(),
  sort: z.enum(["featured", "name", "price-asc", "price-desc"]).default("featured"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
});
export type CatalogProductsQuery = z.infer<typeof catalogProductsQuerySchema>;

export const catalogCategoryWriteSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(120),
  tone: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  symbol: z.string().trim().min(1).max(16),
  sortOrder: z.number().int().min(0),
});
export const catalogSubcategoryWriteSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  categorySlug: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1).max(120),
  sortOrder: z.number().int().min(0),
});
export const catalogProductWriteSchema = z.object({
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(160),
  subcategorySlug: z.string().trim().min(1).max(120),
  priceToman: z.number().int().min(0).nullable().optional(),
  weight: z.string().trim().min(1).max(80).nullable().optional(),
  description: z.string().trim().min(1).nullable().optional(),
  imageUrl: z.url().nullable().optional(),
  ingredients: z.string().trim().min(1).nullable().optional(),
  allergens: z.string().trim().min(1).nullable().optional(),
  storageInstructions: z.string().trim().min(1).nullable().optional(),
  usageInstructions: z.string().trim().min(1).nullable().optional(),
  shelfLife: z.string().trim().min(1).max(120).nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().min(0),
});
export type CatalogCategoryWrite = z.infer<typeof catalogCategoryWriteSchema>;
export type CatalogSubcategoryWrite = z.infer<typeof catalogSubcategoryWriteSchema>;
export type CatalogProductWrite = z.infer<typeof catalogProductWriteSchema>;

export const cartItemInputSchema = z.object({
  productSlug: z.string().trim().min(1).max(160),
  quantity: z.number().int().min(1).max(99).default(1),
});
export type CartItemInput = z.infer<typeof cartItemInputSchema>;

export const addressInputSchema = z.object({
  recipientName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(32),
  province: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  addressLine: z.string().trim().min(5).max(500),
  isDefault: z.boolean().optional().default(false),
});
export const addressUpdateSchema = z.object({
  recipientName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(7).max(32).optional(),
  province: z.string().trim().min(2).max(80).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  postalCode: z.string().trim().min(3).max(20).optional(),
  addressLine: z.string().trim().min(5).max(500).optional(),
  isDefault: z.boolean().optional(),
});
export const checkoutInputSchema = z.object({
  addressId: z.uuid(),
  couponCode: z.string().trim().min(3).max(40).optional(),
});
export type AddressInput = z.infer<typeof addressInputSchema>;
export type AddressUpdate = z.infer<typeof addressUpdateSchema>;
export type CheckoutInput = z.infer<typeof checkoutInputSchema>;

export const orderStatusSchema = z.enum(["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export const orderStatusUpdateSchema = z.object({
  status: orderStatusSchema,
  paymentStatus: z.enum(["unpaid", "paid", "refunded", "failed"]).optional(),
  carrier: z.string().trim().min(2).max(120).optional(),
  trackingNumber: z.string().trim().min(3).max(120).optional(),
});
export type OrderStatusUpdate = z.infer<typeof orderStatusUpdateSchema>;

export const reviewStatusSchema = z.enum(["pending", "approved", "rejected"]);
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export const reviewInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(1000),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;
export const productReviewSchema = z.object({
  id: z.uuid(),
  productSlug: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  authorName: z.string().min(1),
  verifiedPurchase: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type ProductReview = z.infer<typeof productReviewSchema>;
export const productReviewsResponseSchema = z.object({
  reviews: z.array(productReviewSchema),
  summary: z.object({
    count: z.number().int().nonnegative(),
    averageRating: z.number().min(1).max(5).nullable(),
  }),
});
export type ProductReviewsResponse = z.infer<typeof productReviewsResponseSchema>;
export const adminReviewSchema = z.object({
  id: z.uuid(),
  productSlug: z.string().min(1),
  productName: z.string().min(1),
  userId: z.uuid(),
  authorName: z.string().min(1),
  authorEmail: z.email(),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  status: reviewStatusSchema,
  verifiedPurchase: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type AdminReview = z.infer<typeof adminReviewSchema>;
export const adminReviewsSchema = z.array(adminReviewSchema);
export const reviewModerationSchema = z.object({ status: reviewStatusSchema });
export type ReviewModeration = z.infer<typeof reviewModerationSchema>;

export const questionStatusSchema = z.enum(["pending", "approved", "rejected"]);
export type QuestionStatus = z.infer<typeof questionStatusSchema>;
export const questionInputSchema = z.object({
  question: z.string().trim().min(10).max(1000),
});
export type QuestionInput = z.infer<typeof questionInputSchema>;
export const productQuestionSchema = z.object({
  id: z.uuid(),
  productSlug: z.string().min(1),
  question: z.string(),
  authorName: z.string().min(1),
  answer: z.string().nullable(),
  answeredAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});
export type ProductQuestion = z.infer<typeof productQuestionSchema>;
export const productQuestionsResponseSchema = z.object({
  questions: z.array(productQuestionSchema),
  summary: z.object({
    count: z.number().int().nonnegative(),
    answeredCount: z.number().int().nonnegative(),
  }),
});
export type ProductQuestionsResponse = z.infer<typeof productQuestionsResponseSchema>;
export const adminQuestionSchema = productQuestionSchema.extend({
  productName: z.string().min(1),
  userId: z.uuid(),
  authorEmail: z.email(),
  status: questionStatusSchema,
});
export type AdminQuestion = z.infer<typeof adminQuestionSchema>;
export const adminQuestionsSchema = z.array(adminQuestionSchema);
export const questionModerationSchema = z.object({ status: questionStatusSchema });
export type QuestionModeration = z.infer<typeof questionModerationSchema>;
export const questionAnswerSchema = z.object({ answer: z.string().trim().min(2).max(1000) });
export type QuestionAnswer = z.infer<typeof questionAnswerSchema>;

export const adminDashboardSummarySchema = z.object({
  userCount: z.number().int().nonnegative(),
  orderCount: z.number().int().nonnegative(),
  paidRevenueToman: z.number().int().nonnegative(),
  pendingOrderCount: z.number().int().nonnegative(),
  lowStockCount: z.number().int().nonnegative(),
});
export type AdminDashboardSummary = z.infer<typeof adminDashboardSummarySchema>;
export const adminDashboardSalesPointSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  revenueToman: z.number().int().nonnegative(),
  orderCount: z.number().int().nonnegative(),
});
export type AdminDashboardSalesPoint = z.infer<typeof adminDashboardSalesPointSchema>;
export const adminDashboardOrderStatusSchema = z.object({
  status: orderStatusSchema,
  count: z.number().int().nonnegative(),
});
export type AdminDashboardOrderStatus = z.infer<typeof adminDashboardOrderStatusSchema>;
export const adminDashboardRecentOrderSchema = z.object({
  id: z.uuid(),
  orderNumber: z.string().min(1),
  customerName: z.string().nullable(),
  totalToman: z.number().int().nonnegative(),
  status: orderStatusSchema,
  createdAt: z.iso.datetime(),
});
export type AdminDashboardRecentOrder = z.infer<typeof adminDashboardRecentOrderSchema>;
export const adminDashboardSchema = z.object({
  summary: adminDashboardSummarySchema,
  pendingReviewCount: z.number().int().nonnegative(),
  pendingQuestionCount: z.number().int().nonnegative(),
  salesTrend: z.array(adminDashboardSalesPointSchema),
  orderStatuses: z.array(adminDashboardOrderStatusSchema),
  recentOrders: z.array(adminDashboardRecentOrderSchema),
});
export type AdminDashboard = z.infer<typeof adminDashboardSchema>;

export const auditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
export type AuditLogsQuery = z.infer<typeof auditLogsQuerySchema>;
export const auditLogSchema = z.object({
  id: z.uuid(),
  actorId: z.uuid().nullable(),
  actorName: z.string().min(1),
  actorEmail: z.string().min(1),
  action: z.string().min(1),
  entityType: z.string().min(1),
  entityId: z.string().nullable(),
  summary: z.string(),
  createdAt: z.iso.datetime(),
});
export type AuditLog = z.infer<typeof auditLogSchema>;
export const auditLogsResponseSchema = z.object({
  logs: z.array(auditLogSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
});
export type AuditLogsResponse = z.infer<typeof auditLogsResponseSchema>;

export const storeSettingsSchema = z.object({
  storeName: z.string().min(1),
  tagline: z.string().nullable(),
  shippingCostToman: z.number().int().nonnegative(),
  freeShippingThresholdToman: z.number().int().nonnegative().nullable(),
  contactPhone: z.string().nullable(),
  contactEmail: z.string().nullable(),
  address: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  telegramUrl: z.string().nullable(),
  whatsappUrl: z.string().nullable(),
  aboutText: z.string().nullable(),
  termsText: z.string().nullable(),
  isStoreEnabled: z.boolean(),
  maintenanceMessage: z.string().nullable(),
  announcementText: z.string(),
  announcementBackgroundColor: z.string(),
  isAnnouncementEnabled: z.boolean(),
  updatedAt: z.iso.datetime(),
});
export type StoreSettings = z.infer<typeof storeSettingsSchema>;

const announcementColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, { message: "رنگ باید کد شش‌رقمی مانند #263d32 باشد" });

export const storeSettingsUpdateSchema = z.object({
  storeName: z.string().trim().min(1).max(120).optional(),
  tagline: z.string().trim().min(1).max(200).nullable().optional(),
  shippingCostToman: z.number().int().min(0).max(1_000_000_000).optional(),
  freeShippingThresholdToman: z.number().int().min(0).max(1_000_000_000).nullable().optional(),
  contactPhone: z.string().trim().min(3).max(32).nullable().optional(),
  contactEmail: z.email().nullable().optional(),
  address: z.string().trim().min(3).max(500).nullable().optional(),
  instagramUrl: z.url().nullable().optional(),
  telegramUrl: z.url().nullable().optional(),
  whatsappUrl: z.url().nullable().optional(),
  aboutText: z.string().trim().min(1).nullable().optional(),
  termsText: z.string().trim().min(1).nullable().optional(),
  isStoreEnabled: z.boolean().optional(),
  maintenanceMessage: z.string().trim().min(1).max(500).nullable().optional(),
  announcementText: z.string().trim().min(1).max(500).optional(),
  announcementBackgroundColor: announcementColorSchema.optional(),
  isAnnouncementEnabled: z.boolean().optional(),
});
export type StoreSettingsUpdate = z.infer<typeof storeSettingsUpdateSchema>;

export const publicStoreSettingsSchema = z.object({
  storeName: z.string().min(1),
  tagline: z.string().nullable(),
  contactPhone: z.string().nullable(),
  contactEmail: z.string().nullable(),
  address: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  telegramUrl: z.string().nullable(),
  whatsappUrl: z.string().nullable(),
  aboutText: z.string().nullable(),
  termsText: z.string().nullable(),
  shippingCostToman: z.number().int().nonnegative(),
  freeShippingThresholdToman: z.number().int().nonnegative().nullable(),
  isStoreEnabled: z.boolean(),
  maintenanceMessage: z.string().nullable(),
  announcementText: z.string(),
  announcementBackgroundColor: z.string(),
  isAnnouncementEnabled: z.boolean(),
});
export type PublicStoreSettings = z.infer<typeof publicStoreSettingsSchema>;

export const bannerPlacementSchema = z.enum(["home-strip", "home-campaign"]);
export type BannerPlacement = z.infer<typeof bannerPlacementSchema>;

const bannerLinkUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("#") || /^https?:\/\//.test(value),
    { message: "نشانی پیوند باید نسبی (/) یا با http یا https باشد" },
  );

export const campaignBannerSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  subtitle: z.string().nullable(),
  imageUrl: z.string().nullable(),
  linkUrl: z.string().nullable(),
  linkLabel: z.string().nullable(),
  placement: bannerPlacementSchema,
  tone: z.string().nullable(),
  sortOrder: z.number().int().nonnegative(),
  isActive: z.boolean(),
  startsAt: z.iso.datetime().nullable(),
  endsAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type CampaignBanner = z.infer<typeof campaignBannerSchema>;
export const campaignBannersSchema = z.array(campaignBannerSchema);

export const campaignBannerWriteSchema = z.object({
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().min(1).max(400).nullable().optional(),
  imageUrl: z.url().nullable().optional(),
  linkUrl: bannerLinkUrlSchema.nullable().optional(),
  linkLabel: z.string().trim().min(1).max(80).nullable().optional(),
  placement: bannerPlacementSchema,
  tone: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
});
export type CampaignBannerWrite = z.infer<typeof campaignBannerWriteSchema>;

export const campaignBannerUpdateSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  subtitle: z.string().trim().min(1).max(400).nullable().optional(),
  imageUrl: z.url().nullable().optional(),
  linkUrl: bannerLinkUrlSchema.nullable().optional(),
  linkLabel: z.string().trim().min(1).max(80).nullable().optional(),
  placement: bannerPlacementSchema.optional(),
  tone: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
});
export type CampaignBannerUpdate = z.infer<typeof campaignBannerUpdateSchema>;

export const bannersQuerySchema = z.object({
  placement: bannerPlacementSchema.optional(),
});
export type BannersQuery = z.infer<typeof bannersQuerySchema>;

export const IMAGE_UPLOAD_MAX_BYTES = 2 * 1024 * 1024;
export const imageUploadMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export type ImageUploadMimeType = (typeof imageUploadMimeTypes)[number];
export const imageUploadResponseSchema = z.object({
  url: z.url(),
  fileName: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  mimeType: z.enum(imageUploadMimeTypes),
});
export type ImageUploadResponse = z.infer<typeof imageUploadResponseSchema>;
