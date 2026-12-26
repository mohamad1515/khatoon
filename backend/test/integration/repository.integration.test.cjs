const assert = require("node:assert/strict");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { test, before, after } = require("node:test");
const dotenv = require("dotenv");
const { eq } = require("drizzle-orm");
const { Pool } = require("pg");

dotenv.config({ path: path.join(__dirname, "..", "..", "..", ".env"), quiet: true });

const { createDatabase } = require("../../dist/db/database.js");
const { CatalogService } = require("../../dist/catalog/catalog.service.js");
const { ContentService } = require("../../dist/content/content.service.js");
const { OrdersService } = require("../../dist/orders/orders.service.js");
const { SettingsService } = require("../../dist/settings/settings.service.js");
const { users } = require("../../dist/users/users.schema.js");
const { catalogCategories, catalogProducts, catalogSubcategories } = require("../../dist/catalog/catalog.schema.js");
const { cartItems, carts } = require("../../dist/cart/cart.schema.js");
const { addresses, inventoryItems, orderItems, orders, paymentAttempts, shipments } = require("../../dist/orders/orders.schema.js");
const { campaignBanners } = require("../../dist/content/content.schema.js");
const { STORE_SETTINGS_KEY, storeSettings } = require("../../dist/settings/settings.schema.js");

const RUN_TAG = `it-${randomUUID().slice(0, 8)}`;
let pool;
let db;
let unavailableReason = "";

before(async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    unavailableReason = "DATABASE_URL تنظیم نشده است";
    return;
  }
  pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 4000, max: 2 });
  try {
    await pool.query("select 1");
    db = createDatabase(pool);
  } catch (error) {
    unavailableReason = `PostgreSQL در دسترس نیست: ${error.message}`;
    await pool.end().catch(() => {});
    pool = undefined;
    db = undefined;
  }
});

after(async () => {
  if (pool) await pool.end().catch(() => {});
});

async function withRollback(fn) {
  const rollbackSignal = new Error("integration-test-rollback");
  try {
    await db.transaction(async (tx) => {
      await fn(tx);
      throw rollbackSignal;
    });
  } catch (error) {
    if (error !== rollbackSignal) throw error;
  }
}

function pgErrorCode(error) {
  return error?.code ?? error?.cause?.code ?? null;
}

async function expectConstraintViolation(tx, action, expectedCode) {
  await assert.rejects(
    () => tx.transaction(async (nested) => {
      await action(nested);
    }),
    (error) => pgErrorCode(error) === expectedCode,
  );
}

async function seedCatalog(tx, suffix) {
  const categorySlug = `it-cat-${suffix}`;
  const subcategorySlug = `it-sub-${suffix}`;
  await tx.insert(catalogCategories).values({
    slug: categorySlug,
    name: `دستهٔ تست ${suffix}`,
    tone: "#b5523b",
    symbol: "✦",
    sortOrder: 0,
  });
  await tx.insert(catalogSubcategories).values({
    slug: subcategorySlug,
    categorySlug,
    name: `زیر‌دستهٔ تست ${suffix}`,
    sortOrder: 0,
  });
  return { categorySlug, subcategorySlug };
}

async function seedUser(tx, suffix) {
  const [user] = await tx
    .insert(users)
    .values({
      fullName: `کاربر تست ${suffix}`,
      email: `${suffix}@integration.test`,
      passwordHash: "integration-test-hash",
    })
    .returning();
  return user;
}

test("CatalogService reads categories, filters and sorts products through real SQL", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-catalog`;
    const { categorySlug, subcategorySlug } = await seedCatalog(tx, suffix);
    await tx.insert(catalogProducts).values([
      {
        slug: `${suffix}-saffron`,
        name: "زعفران تست",
        subcategorySlug,
        priceToman: 450000,
        weight: "۱ گرم",
        description: "توضیح زعفران تست",
        isPublished: true,
        sortOrder: 0,
      },
      {
        slug: `${suffix}-cinnamon`,
        name: "دارچین تست",
        subcategorySlug,
        priceToman: 120000,
        weight: "۱۰۰ گرم",
        description: "توضیح دارچین تست",
        isPublished: true,
        sortOrder: 1,
      },
      {
        slug: `${suffix}-draft`,
        name: "محصول پیش‌نویس تست",
        subcategorySlug,
        priceToman: 90000,
        weight: null,
        description: null,
        isPublished: false,
        sortOrder: 2,
      },
    ]);

    const service = new CatalogService(tx);
    const categories = await service.getCategories();
    const category = categories.find((item) => item.slug === categorySlug);
    assert.ok(category);
    assert.equal(category.subcategories.length, 1);
    assert.equal(category.subcategories[0].slug, subcategorySlug);

    const cheapestFirst = await service.getProducts({ categorySlug, sort: "price-asc", page: 1, pageSize: 24 });
    assert.deepEqual(cheapestFirst.map((item) => item.slug), [`${suffix}-cinnamon`, `${suffix}-saffron`]);
    assert.equal(cheapestFirst[0].categoryName, `دستهٔ تست ${suffix}`);

    const search = await service.getProducts({ categorySlug, q: "دارچین تست", sort: "name", page: 1, pageSize: 24 });
    assert.deepEqual(search.map((item) => item.slug), [`${suffix}-cinnamon`]);

    const count = await service.getProductsCount({ categorySlug, sort: "featured", page: 1, pageSize: 24 });
    assert.equal(count, 2);
  });
});

test("CatalogService stores, reads, and clears product image URLs", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-product-image`;
    const { subcategorySlug } = await seedCatalog(tx, suffix);
    const service = new CatalogService(tx);
    const slug = `${suffix}-saffron`;
    const imageUrl = "http://localhost:4000/uploads/test-image.png";

    const created = await service.createProduct({
      slug,
      name: "محصول تصویر تست",
      subcategorySlug,
      priceToman: 100000,
      imageUrl,
      isPublished: true,
      sortOrder: 0,
    });
    assert.equal(created.imageUrl, imageUrl);

    const listed = (await service.getAdminProducts({ sort: "featured", page: 1, pageSize: 100 }))
      .find((item) => item.slug === slug);
    assert.equal(listed.imageUrl, imageUrl);

    const published = await service.getProduct(slug);
    assert.equal(published.imageUrl, imageUrl);

    const updated = await service.updateProduct(slug, {
      name: "محصول تصویر تست",
      subcategorySlug,
      priceToman: 100000,
      imageUrl: null,
      isPublished: true,
      sortOrder: 0,
    });
    assert.equal(updated.imageUrl, null);
  });
});

test("SettingsService keeps one settings row and persists partial updates", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const service = new SettingsService(tx);
    const initial = await service.getSettings();
    assert.equal(initial.key, STORE_SETTINGS_KEY);

    const updated = await service.updateSettings({
      storeName: "خاتون تست",
      shippingCostToman: 45000,
      freeShippingThresholdToman: 500000,
      announcementText: "خط اول\nخط دوم",
      announcementBackgroundColor: "#123456",
      isAnnouncementEnabled: false,
    });
    assert.equal(updated.storeName, "خاتون تست");
    assert.equal(updated.shippingCostToman, 45000);
    assert.equal(updated.freeShippingThresholdToman, 500000);
    assert.equal(updated.announcementText, "خط اول\nخط دوم");
    assert.equal(updated.announcementBackgroundColor, "#123456");
    assert.equal(updated.isAnnouncementEnabled, false);

    const publicSettings = await service.getPublicSettings();
    assert.equal(publicSettings.shippingCostToman, 45000);
    assert.equal(publicSettings.freeShippingThresholdToman, 500000);
    assert.equal(publicSettings.announcementText, "خط اول\nخط دوم");
    assert.equal(publicSettings.announcementBackgroundColor, "#123456");
    assert.equal(publicSettings.isAnnouncementEnabled, false);

    const partial = await service.updateSettings({ isStoreEnabled: false });
    assert.equal(partial.shippingCostToman, 45000);
    assert.equal(partial.freeShippingThresholdToman, 500000);
    assert.equal(partial.isStoreEnabled, false);
    assert.equal(partial.announcementBackgroundColor, "#123456");
    assert.equal(partial.isAnnouncementEnabled, false);

    const rows = await tx.select().from(storeSettings);
    assert.equal(rows.length, 1);

    await assert.rejects(
      () => tx.insert(storeSettings).values({ key: "second-store" }),
      (error) => pgErrorCode(error) === "23514",
    );
  });
});

test("ContentService creates, filters and updates campaign banners with database constraints", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-banner`;
    const service = new ContentService(tx);

    const active = await service.createBanner({
      title: `کمپین فعال ${suffix}`,
      placement: "home-strip",
      sortOrder: 1,
      isActive: true,
    });
    const inactive = await service.createBanner({
      title: `کمپین غیرفعال ${suffix}`,
      placement: "home-strip",
      sortOrder: 2,
      isActive: false,
    });

    const publicList = await service.getPublicBanners({ placement: "home-strip" });
    const visibleIds = publicList.map((banner) => banner.id);
    assert.equal(visibleIds.includes(active.id), true);
    assert.equal(visibleIds.includes(inactive.id), false);

    const updated = await service.updateBanner(active.id, { isActive: false });
    assert.equal(updated.isActive, false);
    const afterUpdate = await service.getPublicBanners({ placement: "home-strip" });
    assert.equal(afterUpdate.some((banner) => banner.id === active.id), false);

    await assert.rejects(
      () => tx.insert(campaignBanners).values({ title: "جایگاه نامعتبر", placement: "sidebar", sortOrder: 0 }),
      (error) => pgErrorCode(error) === "23514",
    );
  });
});

test("database constraints reject duplicate emails, orphan order items and invalid quantities", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-constraint`;
    const user = await seedUser(tx, suffix);

    await expectConstraintViolation(
      tx,
      (nested) => nested.insert(users).values({ fullName: "کاربر تکراری", email: user.email, passwordHash: "x" }),
      "23505",
    );

    await expectConstraintViolation(
      tx,
      (nested) => nested.insert(orderItems).values({
        orderId: randomUUID(),
        productSlug: "missing-product",
        productName: "ناموجود",
        unitPriceToman: 1000,
        quantity: 1,
        lineTotalToman: 1000,
      }),
      "23503",
    );

    const [order] = await tx
      .insert(orders)
      .values({
        orderNumber: `IT-${randomUUID().slice(0, 12)}`,
        userId: user.id,
        subtotalToman: 1000,
        totalToman: 1000,
      })
      .returning();

    await expectConstraintViolation(
      tx,
      (nested) => nested.insert(orderItems).values({
        orderId: order.id,
        productSlug: "missing-product",
        productName: "ناموجود",
        unitPriceToman: 1000,
        quantity: 0,
        lineTotalToman: 0,
      }),
      "23514",
    );
  });
});

test("OrdersService manages addresses with ownership, single default and default promotion", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-address`;
    const user = await seedUser(tx, suffix);
    const otherUser = await seedUser(tx, `${suffix}-other`);
    const service = new OrdersService(tx);

    const first = await service.createAddress(user.id, {
      recipientName: "سارا محمدی",
      phone: "09120000000",
      province: "تهران",
      city: "تهران",
      postalCode: "1234567890",
      addressLine: "خیابان آزادی، پلاک ۱۲",
      isDefault: true,
    });
    const second = await service.createAddress(user.id, {
      recipientName: "علی رضایی",
      phone: "09121111111",
      province: "اصفهان",
      city: "اصفهان",
      postalCode: "9876543210",
      addressLine: "خیابان چهارباغ، پلاک ۸",
      isDefault: false,
    });

    const updated = await service.updateAddress(user.id, second.id, {
      city: "خمینی‌شهر",
      addressLine: "خیابان دانشگاه، پلاک ۸",
    });
    assert.equal(updated.city, "خمینی‌شهر");
    assert.equal(updated.recipientName, "علی رضایی");
    assert.equal(updated.isDefault, false);

    await assert.rejects(() => service.updateAddress(otherUser.id, second.id, { city: "مشهد" }), /آدرس یافت نشد/);
    await assert.rejects(() => service.deleteAddress(otherUser.id, second.id), /آدرس یافت نشد/);

    const promoted = await service.updateAddress(user.id, second.id, { isDefault: true });
    assert.equal(promoted.isDefault, true);
    const afterPromotion = await service.getAddresses(user.id);
    assert.equal(afterPromotion.filter((item) => item.isDefault).length, 1);
    assert.equal(afterPromotion.find((item) => item.id === first.id).isDefault, false);

    await service.deleteAddress(user.id, second.id);
    const afterDelete = await service.getAddresses(user.id);
    assert.equal(afterDelete.length, 1);
    assert.equal(afterDelete[0].id, first.id);
    assert.equal(afterDelete[0].isDefault, true);
  });
});


async function seedOrderFixture(tx, suffix, cartQuantity) {
  const { subcategorySlug } = await seedCatalog(tx, suffix);
  const productSlug = `${suffix}-saffron`;
  await tx.insert(catalogProducts).values({
    slug: productSlug,
    name: "زعفران یکپارچه",
    subcategorySlug,
    priceToman: 450000,
    weight: "۱ گرم",
    description: null,
    isPublished: true,
    sortOrder: 0,
  });
  await tx.insert(inventoryItems).values({ productSlug, quantity: 10, reservedQuantity: 0 });
  await tx
    .insert(storeSettings)
    .values({ key: STORE_SETTINGS_KEY, shippingCostToman: 0 })
    .onConflictDoUpdate({
      target: storeSettings.key,
      set: { shippingCostToman: 0, freeShippingThresholdToman: null },
    });

  const user = await seedUser(tx, suffix);
  const [address] = await tx
    .insert(addresses)
    .values({
      userId: user.id,
      recipientName: "سارا محمدی",
      phone: "09120000000",
      province: "تهران",
      city: "تهران",
      postalCode: "1234567890",
      addressLine: "خیابان آزادی، پلاک ۱۲",
      isDefault: true,
    })
    .returning();
  const [cart] = await tx.insert(carts).values({ userId: user.id }).returning();
  if (cartQuantity > 0) {
    await tx.insert(cartItems).values({ cartId: cart.id, productSlug, quantity: cartQuantity });
  }
  return { productSlug, user, address, cart };
}

test("OrdersService checkouts atomically, snapshots items, reserves inventory and clears the cart", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-checkout`;
    const { productSlug, user, address, cart } = await seedOrderFixture(tx, suffix, 2);

    const service = new OrdersService(tx);
    const order = await service.checkout(user.id, { addressId: address.id });

    assert.equal(order.subtotalToman, 900000);
    assert.equal(order.discountToman, 0);
    assert.equal(order.shippingCostToman, 0);
    assert.equal(order.totalToman, 900000);
    assert.equal(order.status, "pending");
    assert.equal(order.paymentStatus, "unpaid");

    const [inventory] = await tx.select().from(inventoryItems).where(eq(inventoryItems.productSlug, productSlug));
    assert.equal(inventory.quantity, 10);
    assert.equal(inventory.reservedQuantity, 2);

    const remainingCartItems = await tx.select().from(cartItems).where(eq(cartItems.cartId, cart.id));
    assert.equal(remainingCartItems.length, 0);

    const attempts = await tx.select().from(paymentAttempts).where(eq(paymentAttempts.orderId, order.id));
    assert.equal(attempts.length, 1);
    assert.equal(attempts[0].provider, "not-configured");

    const detail = await service.getOrderForUser(user.id, order.id);
    assert.equal(detail.items.length, 1);
    assert.equal(detail.items[0].productName, "زعفران یکپارچه");
    assert.equal(detail.items[0].lineTotalToman, 900000);
    assert.ok(detail.shipment);
    await assert.rejects(() => service.getOrderForUser(user.id, randomUUID()), /سفارش یافت نشد/);

    const allOrders = await service.getAllOrders();
    const adminOrder = allOrders.find((item) => item.id === order.id);
    assert.ok(adminOrder);
    assert.equal(adminOrder.customer.email, user.email);
    assert.equal(adminOrder.address.postalCode, "1234567890");
    assert.equal(adminOrder.items.length, 1);
    assert.ok(adminOrder.shipment);
  });
});

test("OrdersService enforces status transitions, inventory release and refund rules", async (t) => {
  if (!db) return t.skip(unavailableReason);
  await withRollback(async (tx) => {
    const suffix = `${RUN_TAG}-status`;
    const { productSlug, user, address, cart } = await seedOrderFixture(tx, suffix, 2);
    const service = new OrdersService(tx);

    const order = await service.checkout(user.id, { addressId: address.id });
    await service.updateOrderStatus(order.id, { status: "confirmed", paymentStatus: "paid" });
    await service.updateOrderStatus(order.id, { status: "preparing" });
    const shipped = await service.updateOrderStatus(order.id, {
      status: "shipped",
      carrier: "پست پیشتاز",
      trackingNumber: "TRK-1",
    });
    assert.equal(shipped.status, "shipped");
    assert.equal(shipped.paymentStatus, "paid");

    const [afterShipping] = await tx.select().from(inventoryItems).where(eq(inventoryItems.productSlug, productSlug));
    assert.equal(afterShipping.quantity, 8);
    assert.equal(afterShipping.reservedQuantity, 0);

    const [shipment] = await tx.select().from(shipments).where(eq(shipments.orderId, order.id));
    assert.equal(shipment.status, "shipped");
    assert.equal(shipment.carrier, "پست پیشتاز");
    assert.equal(shipment.trackingNumber, "TRK-1");

    await assert.rejects(
      () => service.updateOrderStatus(order.id, { status: "cancelled" }),
      /تغییر وضعیت سفارش مجاز نیست/,
    );

    await tx.insert(cartItems).values({ cartId: cart.id, productSlug, quantity: 3 });
    const secondOrder = await service.checkout(user.id, { addressId: address.id });
    await service.updateOrderStatus(secondOrder.id, { status: "confirmed", paymentStatus: "paid" });
    await assert.rejects(
      () => service.updateOrderStatus(secondOrder.id, { status: "cancelled" }),
      /بازپرداخت/,
    );
    const cancelled = await service.updateOrderStatus(secondOrder.id, { status: "cancelled", paymentStatus: "refunded" });
    assert.equal(cancelled.paymentStatus, "refunded");
    assert.equal(cancelled.status, "cancelled");

    const [afterRefund] = await tx.select().from(inventoryItems).where(eq(inventoryItems.productSlug, productSlug));
    assert.equal(afterRefund.quantity, 8);
    assert.equal(afterRefund.reservedQuantity, 0);

    await tx.insert(cartItems).values({ cartId: cart.id, productSlug, quantity: 9 });
    await assert.rejects(
      () => service.checkout(user.id, { addressId: address.id }),
      /موجودی محصول/,
    );
    const [afterFailedCheckout] = await tx.select().from(inventoryItems).where(eq(inventoryItems.productSlug, productSlug));
    assert.equal(afterFailedCheckout.quantity, 8);
    assert.equal(afterFailedCheckout.reservedQuantity, 0);
  });
});




