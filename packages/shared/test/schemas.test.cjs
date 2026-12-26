const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  addressInputSchema,
  addressUpdateSchema,
  bannersQuerySchema,
  campaignBannerUpdateSchema,
  campaignBannerWriteSchema,
  cartItemInputSchema,
  catalogProductsQuerySchema,
  checkoutInputSchema,
  forgotPasswordRequestSchema,
  healthReadinessSchema,
  healthResponseSchema,
  imageUploadResponseSchema,
  loginRequestSchema,
  orderStatusUpdateSchema,
  questionAnswerSchema,
  questionInputSchema,
  registerRequestSchema,
  resetPasswordRequestSchema,
  reviewInputSchema,
  storeSettingsUpdateSchema,
  verifyEmailRequestSchema,
} = require("../dist/index.js");

test("register schema accepts valid input and rejects weak credentials", () => {
  assert.equal(registerRequestSchema.safeParse({ fullName: "مریم رضایی", email: "maryam@example.com", password: "strongpass1" }).success, true);
  assert.equal(registerRequestSchema.safeParse({ fullName: "م", email: "maryam@example.com", password: "strongpass1" }).success, false);
  assert.equal(registerRequestSchema.safeParse({ fullName: "مریم", email: "not-an-email", password: "strongpass1" }).success, false);
  assert.equal(registerRequestSchema.safeParse({ fullName: "مریم", email: "maryam@example.com", password: "short" }).success, false);
});

test("login and password recovery schemas enforce their required fields", () => {
  assert.equal(loginRequestSchema.safeParse({ email: "user@example.com", password: "x" }).success, true);
  assert.equal(forgotPasswordRequestSchema.safeParse({ email: "user@example.com" }).success, true);
  assert.equal(forgotPasswordRequestSchema.safeParse({ email: "invalid" }).success, false);
  assert.equal(resetPasswordRequestSchema.safeParse({ token: "t".repeat(20), password: "newpassword1" }).success, true);
  assert.equal(resetPasswordRequestSchema.safeParse({ token: "too-short", password: "newpassword1" }).success, false);
  assert.equal(verifyEmailRequestSchema.safeParse({ token: "t".repeat(20) }).success, true);
  assert.equal(verifyEmailRequestSchema.safeParse({ token: "short" }).success, false);
});

test("cart, checkout, and address schemas enforce limits and defaults", () => {
  assert.equal(cartItemInputSchema.parse({ productSlug: "cinnamon", quantity: 2 }).quantity, 2);
  assert.equal(cartItemInputSchema.parse({ productSlug: "cinnamon" }).quantity, 1);
  assert.equal(cartItemInputSchema.safeParse({ productSlug: "cinnamon", quantity: 100 }).success, false);
  assert.equal(cartItemInputSchema.safeParse({ productSlug: "cinnamon", quantity: 0 }).success, false);

  const address = addressInputSchema.parse({
    recipientName: "سارا محمدی",
    phone: "09120000000",
    province: "تهران",
    city: "تهران",
    postalCode: "1234567890",
    addressLine: "خیابان آزادی، پلاک ۱۲",
  });
  assert.equal(address.isDefault, false);
  assert.equal(addressInputSchema.safeParse({ recipientName: "سارا", phone: "0912", province: "تهران", city: "تهران", postalCode: "123", addressLine: "خیابان" }).success, false);

  assert.equal(checkoutInputSchema.safeParse({ addressId: "6f1c2a9e-1c3d-4a5b-8c7d-9e0f1a2b3c4d" }).success, true);
  assert.equal(checkoutInputSchema.safeParse({ addressId: "not-a-uuid" }).success, false);
});

test("address updates stay optional without defaults and keep field bounds", () => {
  assert.deepEqual(addressUpdateSchema.parse({ isDefault: true }), { isDefault: true });
  assert.deepEqual(addressUpdateSchema.parse({ city: "تهران" }), { city: "تهران" });
  assert.equal(addressUpdateSchema.safeParse({ city: "ت" }).success, false);
  assert.equal(addressUpdateSchema.safeParse({ phone: "123" }).success, false);
  assert.equal(addressUpdateSchema.safeParse({ postalCode: "12" }).success, false);
  assert.equal(addressUpdateSchema.safeParse({ addressLine: "خانه" }).success, false);
  assert.equal(addressUpdateSchema.safeParse({ recipientName: "سارا", isDefault: false }).success, true);
  assert.equal(addressUpdateSchema.safeParse({ recipientName: "" }).success, false);
});

test("order status update keeps the allowed statuses and optional shipping fields", () => {
  assert.equal(orderStatusUpdateSchema.safeParse({ status: "shipped", paymentStatus: "paid", carrier: "پست", trackingNumber: "TRK-1" }).success, true);
  assert.equal(orderStatusUpdateSchema.safeParse({ status: "unknown" }).success, false);
  assert.equal(orderStatusUpdateSchema.safeParse({ status: "shipped", paymentStatus: "invalid" }).success, false);
});

test("review and question schemas enforce rating and text bounds", () => {
  assert.equal(reviewInputSchema.safeParse({ rating: 5, comment: "خیلی خوش‌عطر و باکیفیت بود" }).success, true);
  assert.equal(reviewInputSchema.safeParse({ rating: 6, comment: "خیلی خوش‌عطر و باکیفیت بود" }).success, false);
  assert.equal(reviewInputSchema.safeParse({ rating: 0, comment: "خیلی خوش‌عطر و باکیفیت بود" }).success, false);
  assert.equal(reviewInputSchema.safeParse({ rating: 4, comment: "کوتاه" }).success, false);

  assert.equal(questionInputSchema.safeParse({ question: "این محصول برای چه غذاهایی مناسب است؟" }).success, true);
  assert.equal(questionInputSchema.safeParse({ question: "کوتاه" }).success, false);
  assert.equal(questionAnswerSchema.safeParse({ answer: "برای انواع خورش و پلو" }).success, true);
  assert.equal(questionAnswerSchema.safeParse({ answer: "ا" }).success, false);
});

test("catalog and banner query schemas normalize defaults and validate enums", () => {
  const query = catalogProductsQuerySchema.parse({});
  assert.equal(query.sort, "featured");
  assert.equal(query.page, 1);
  assert.equal(query.pageSize, 24);
  assert.equal(catalogProductsQuerySchema.safeParse({ pageSize: 500 }).success, false);
  assert.equal(bannersQuerySchema.safeParse({ placement: "home-strip" }).success, true);
  assert.equal(bannersQuerySchema.safeParse({ placement: "sidebar" }).success, false);
});

test("store settings updates validate email and URLs without requiring every field", () => {
  assert.equal(storeSettingsUpdateSchema.safeParse({ shippingCostToman: 45000 }).success, true);
  assert.equal(storeSettingsUpdateSchema.safeParse({ shippingCostToman: -1 }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ contactEmail: "not-an-email" }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ instagramUrl: "not-a-url" }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ freeShippingThresholdToman: null }).success, true);
});

test("store settings updates validate the announcement bar fields", () => {
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementText: "line one\nline two" }).success, true);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementText: "   " }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementText: "x".repeat(501) }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementBackgroundColor: "#263d32" }).success, true);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementBackgroundColor: "#ABC123" }).success, true);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementBackgroundColor: "green" }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ announcementBackgroundColor: "#263d3" }).success, false);
  assert.equal(storeSettingsUpdateSchema.safeParse({ isAnnouncementEnabled: false }).success, true);
  assert.equal(storeSettingsUpdateSchema.safeParse({ isAnnouncementEnabled: "no" }).success, false);
});

test("campaign banner writes apply defaults and validate placement, tone, and link", () => {
  const parsed = campaignBannerWriteSchema.parse({ title: "کمپین ادویه", placement: "home-campaign" });
  assert.equal(parsed.sortOrder, 0);
  assert.equal(parsed.isActive, true);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "ab", placement: "home-campaign" }).success, false);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "کمپین معتبر", placement: "unknown" }).success, false);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "کمپین معتبر", placement: "home-strip", tone: "green" }).success, false);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "کمپین معتبر", placement: "home-strip", linkUrl: "/products" }).success, true);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "کمپین معتبر", placement: "home-strip", linkUrl: "https://example.com" }).success, true);
  assert.equal(campaignBannerWriteSchema.safeParse({ title: "کمپین معتبر", placement: "home-strip", linkUrl: "javascript:alert(1)" }).success, false);
});

test("campaign banner patches stay optional so partial updates keep stored values", () => {
  assert.equal(campaignBannerUpdateSchema.safeParse({ isActive: false }).success, true);
  assert.deepEqual(campaignBannerUpdateSchema.parse({ isActive: false }), { isActive: false });
  assert.equal(campaignBannerUpdateSchema.safeParse({ placement: "bad" }).success, false);
});

test("health schemas validate liveness and readiness payloads", () => {
  assert.equal(healthResponseSchema.safeParse({ status: "ok", timestamp: "2026-12-21T08:30:00.000Z" }).success, true);
  assert.equal(healthResponseSchema.safeParse({ status: "degraded", timestamp: "2026-12-21T08:30:00.000Z" }).success, false);
  assert.equal(healthReadinessSchema.safeParse({ status: "ok", database: "up", timestamp: "2026-12-21T08:30:00.000Z", uptimeSeconds: 120 }).success, true);
  assert.equal(healthReadinessSchema.safeParse({ status: "error", database: "down", timestamp: "2026-12-21T08:30:00.000Z", uptimeSeconds: 0 }).success, true);
  assert.equal(healthReadinessSchema.safeParse({ status: "error", database: "maybe", timestamp: "2026-12-21T08:30:00.000Z", uptimeSeconds: 1 }).success, false);
  assert.equal(healthReadinessSchema.safeParse({ status: "ok", database: "up", timestamp: "not-a-date", uptimeSeconds: 1 }).success, false);
});

test("image upload responses require an absolute URL, positive size, and an allowed image type", () => {
  assert.equal(imageUploadResponseSchema.safeParse({
    url: "http://localhost:4000/uploads/2b0d1f4e.png",
    fileName: "2b0d1f4e.png",
    sizeBytes: 1024,
    mimeType: "image/png",
  }).success, true);
  assert.equal(imageUploadResponseSchema.safeParse({
    url: "not-a-url",
    fileName: "2b0d1f4e.png",
    sizeBytes: 1024,
    mimeType: "image/png",
  }).success, false);
  assert.equal(imageUploadResponseSchema.safeParse({
    url: "http://localhost:4000/uploads/2b0d1f4e.gif",
    fileName: "2b0d1f4e.gif",
    sizeBytes: 1024,
    mimeType: "image/gif",
  }).success, false);
  assert.equal(imageUploadResponseSchema.safeParse({
    url: "http://localhost:4000/uploads/2b0d1f4e.png",
    fileName: "2b0d1f4e.png",
    sizeBytes: 0,
    mimeType: "image/png",
  }).success, false);
});
