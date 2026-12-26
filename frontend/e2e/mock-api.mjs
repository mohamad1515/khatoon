import http from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.MOCK_API_PORT ?? 4100);
const WEB_ORIGIN = process.env.MOCK_WEB_ORIGIN ?? "http://localhost:3100";
const MOCK_IMAGE_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const categories = [
  {
    slug: "spices",
    name: "ادویه",
    tone: "#b5523b",
    symbol: "✦",
    sortOrder: 0,
    subcategories: [{ slug: "single-spices", categorySlug: "spices", name: "ادویه تکی", sortOrder: 0 }],
  },
  {
    slug: "pastes",
    name: "رب و چاشنی",
    tone: "#c0392b",
    symbol: "◉",
    sortOrder: 1,
    subcategories: [{ slug: "tomato-paste", categorySlug: "pastes", name: "رب", sortOrder: 0 }],
  },
];

const products = [
  {
    slug: "saffron",
    name: "زعفران ممتاز",
    categorySlug: "spices",
    categoryName: "ادویه",
    subcategorySlug: "single-spices",
    subcategoryName: "ادویه تکی",
    tone: "#b5523b",
    symbol: "✦",
    priceToman: 450000,
    weight: "۱ گرم",
    description: "زعفران خالص و خوش‌عطر برای پلو و خورش.",
    imageUrl: null,
    ingredients: null,
    allergens: null,
    storageInstructions: null,
    usageInstructions: null,
    shelfLife: null,
  },
  {
    slug: "cinnamon",
    name: "دارچین",
    categorySlug: "spices",
    categoryName: "ادویه",
    subcategorySlug: "single-spices",
    subcategoryName: "ادویه تکی",
    tone: "#a66a3f",
    symbol: "❖",
    priceToman: 120000,
    weight: "۱۰۰ گرم",
    description: "دارچین معطر و تازه.",
    imageUrl: null,
    ingredients: null,
    allergens: null,
    storageInstructions: null,
    usageInstructions: null,
    shelfLife: null,
  },
  {
    slug: "tomato-paste",
    name: "رب گوجه خانگی",
    categorySlug: "pastes",
    categoryName: "رب و چاشنی",
    subcategorySlug: "tomato-paste",
    subcategoryName: "رب",
    tone: "#c0392b",
    symbol: "◉",
    priceToman: 180000,
    weight: "۵۰۰ گرم",
    description: "رب گوجهٔ خانگی با طعم اصیل.",
    imageUrl: null,
    ingredients: null,
    allergens: null,
    storageInstructions: null,
    usageInstructions: null,
    shelfLife: null,
  },
];

const publicSettings = {
  storeName: "خاتون",
  tagline: "طعم خوبِ خانه، برای هر روز",
  contactPhone: null,
  contactEmail: null,
  address: null,
  instagramUrl: null,
  telegramUrl: null,
  whatsappUrl: null,
  aboutText: null,
  termsText: null,
  shippingCostToman: 0,
  freeShippingThresholdToman: null,
  isStoreEnabled: true,
  maintenanceMessage: null,
  announcementText: "ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران\nپشتیبانی از ۷ صبح تا ۱۰ شب",
  announcementBackgroundColor: "#263d32",
  isAnnouncementEnabled: true,
};

const productBySlug = new Map(products.map((product) => [product.slug, product]));
const orderStatuses = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"];
const paymentStatuses = ["unpaid", "paid", "refunded", "failed"];

function seedUsers() {
  return [
    { id: randomUUID(), fullName: "مشتری آزمایشی", email: "customer@khatoon.test", password: "khatoon1234", roles: ["Customer"], emailVerifiedAt: null },
    { id: randomUUID(), fullName: "مدیر خاتون", email: "admin@khatoon.test", password: "khatoon1234", roles: ["Admin", "Super Admin"], emailVerifiedAt: "2026-01-01T00:00:00.000Z" },
  ];
}

function createState() {
  return {
    users: seedUsers(),
    sessions: new Map(),
    carts: new Map(),
    wishlists: new Map(),
    addresses: new Map(),
    orders: [],
    orderSequence: 1000,
  };
}

let state = createState();

function publicUser(user) {
  return { id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt, roles: user.roles };
}

function readJson(request) {
  return new Promise((resolve) => {
    let raw = "";
    request.on("data", (chunk) => { raw += chunk; });
    request.on("end", () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
  });
}

function drainRequest(request) {
  return new Promise((resolve) => {
    request.on("data", () => {});
    request.on("end", resolve);
    request.on("error", resolve);
    request.resume();
  });
}

function parseCookies(header) {
  const result = {};
  for (const part of String(header ?? "").split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    result[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return result;
}

function currentUser(request) {
  const cookies = parseCookies(request.headers.cookie);
  const userId = state.sessions.get(cookies.khatoon_access ?? "");
  return state.users.find((user) => user.id === userId) ?? null;
}

function isAdmin(user) {
  return user.roles.includes("Admin") || user.roles.includes("Super Admin");
}

function sendJson(response, status, payload, origin, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Vary": "Origin",
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

function sessionHeaders(user) {
  const token = randomUUID();
  state.sessions.set(token, user.id);
  return {
    "Set-Cookie": [
      `khatoon_access=${token}; Path=/; HttpOnly; SameSite=Lax`,
      `khatoon_refresh=${token}; Path=/api/v1/auth; HttpOnly; SameSite=Lax`,
    ],
  };
}

function clearedSessionHeaders() {
  return {
    "Set-Cookie": [
      "khatoon_access=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      "khatoon_refresh=; Path=/api/v1/auth; HttpOnly; SameSite=Lax; Max-Age=0",
    ],
  };
}

function getCart(userId) {
  if (!state.carts.has(userId)) state.carts.set(userId, new Map());
  return state.carts.get(userId);
}

function cartPayload(userId) {
  return [...getCart(userId).entries()]
    .map(([slug, quantity]) => {
      const product = productBySlug.get(slug);
      if (!product) return null;
      return { productSlug: slug, quantity, name: product.name, priceToman: product.priceToman, weight: product.weight, imageUrl: product.imageUrl };
    })
    .filter(Boolean);
}

function getWishlist(userId) {
  if (!state.wishlists.has(userId)) state.wishlists.set(userId, new Set());
  return state.wishlists.get(userId);
}

function wishlistPayload(userId) {
  return [...getWishlist(userId)]
    .map((slug) => {
      const product = productBySlug.get(slug);
      if (!product) return null;
      return { productSlug: slug, name: product.name, priceToman: product.priceToman, weight: product.weight, imageUrl: product.imageUrl };
    })
    .filter(Boolean);
}

function getAddresses(userId) {
  if (!state.addresses.has(userId)) state.addresses.set(userId, []);
  return state.addresses.get(userId);
}

function orderDetail(order) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotalToman: order.subtotalToman,
    discountToman: order.discountToman,
    couponCode: order.couponCode,
    shippingCostToman: order.shippingCostToman,
    totalToman: order.totalToman,
    createdAt: order.createdAt,
    items: order.items,
    shipment: order.shipment,
  };
}

function orderSummary(order) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotalToman: order.subtotalToman,
    shippingCostToman: order.shippingCostToman,
    totalToman: order.totalToman,
    createdAt: order.createdAt,
  };
}

function adminOrder(order) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotalToman: order.subtotalToman,
    shippingCostToman: order.shippingCostToman,
    totalToman: order.totalToman,
    createdAt: order.createdAt,
    customer: order.customer,
    address: order.address,
    items: order.items,
    shipment: order.shipment ? { carrier: order.shipment.carrier, trackingNumber: order.shipment.trackingNumber } : null,
  };
}

function adminProduct(product, index) {
  return { ...product, isPublished: product.isPublished ?? true, sortOrder: product.sortOrder ?? index };
}

function resolveSubcategory(subcategorySlug) {
  const category = categories.find((item) => item.subcategories.some((subcategory) => subcategory.slug === subcategorySlug));
  const subcategory = category?.subcategories.find((item) => item.slug === subcategorySlug);
  return category && subcategory ? { category, subcategory } : null;
}

function sortedOrders() {
  return [...state.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function dashboardPayload() {
  const today = new Date();
  const days = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
    days.push(date.toISOString().slice(0, 10));
  }
  const salesTrend = days.map((date) => {
    const paidOrders = state.orders.filter((order) => order.paymentStatus === "paid" && order.createdAt.slice(0, 10) === date);
    return {
      date,
      revenueToman: paidOrders.reduce((sum, order) => sum + order.totalToman, 0),
      orderCount: paidOrders.length,
    };
  });
  const paidOrders = state.orders.filter((order) => order.paymentStatus === "paid");
  return {
    summary: {
      userCount: state.users.length,
      orderCount: state.orders.length,
      paidRevenueToman: paidOrders.reduce((sum, order) => sum + order.totalToman, 0),
      pendingOrderCount: state.orders.filter((order) => order.status === "pending").length,
      lowStockCount: 0,
    },
    pendingReviewCount: 0,
    pendingQuestionCount: 0,
    salesTrend,
    orderStatuses: orderStatuses.map((status) => ({
      status,
      count: state.orders.filter((order) => order.status === status).length,
    })),
    recentOrders: sortedOrders().slice(0, 5).map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customer?.fullName ?? null,
      totalToman: order.totalToman,
      status: order.status,
      createdAt: order.createdAt,
    })),
  };
}

function filterProducts(params) {
  const categorySlug = params.get("categorySlug");
  const subcategorySlug = params.get("subcategorySlug");
  const q = (params.get("q") ?? "").trim();
  let list = products.filter((product) => {
    if (categorySlug && product.categorySlug !== categorySlug) return false;
    if (subcategorySlug && product.subcategorySlug !== subcategorySlug) return false;
    if (q && !`${product.name} ${product.description ?? ""}`.includes(q)) return false;
    return true;
  });
  const sort = params.get("sort") ?? "featured";
  if (sort === "price-asc") list = [...list].sort((a, b) => (a.priceToman ?? 0) - (b.priceToman ?? 0));
  else if (sort === "price-desc") list = [...list].sort((a, b) => (b.priceToman ?? 0) - (a.priceToman ?? 0));
  else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "fa"));
  return list;
}

const server = http.createServer(async (request, response) => {
  const origin = request.headers.origin ?? WEB_ORIGIN;
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "content-type,accept,x-request-id",
    });
    response.end();
    return;
  }

  const url = new URL(request.url ?? "/", `http://localhost:${PORT}`);
  const path = url.pathname;
  const method = request.method ?? "GET";

  if (method === "POST" && path === "/__test__/reset") {
    state = createState();
    return sendJson(response, 200, { reset: true }, origin);
  }

  if (method === "GET" && path === "/api/v1/health") return sendJson(response, 200, { status: "ok", timestamp: new Date().toISOString() }, origin);
  if (method === "GET" && path === "/uploads/mock-image.png") {
    response.writeHead(200, { "Content-Type": "image/png", "Access-Control-Allow-Origin": origin });
    response.end(Buffer.from(MOCK_IMAGE_BASE64, "base64"));
    return;
  }
  if (method === "GET" && path === "/api/v1/categories") return sendJson(response, 200, categories, origin);
  if (method === "GET" && path === "/api/v1/settings/public") return sendJson(response, 200, publicSettings, origin);
  if (method === "GET" && path === "/api/v1/banners") return sendJson(response, 200, [], origin);
  if (method === "GET" && path === "/api/v1/products/count") return sendJson(response, 200, filterProducts(url.searchParams).length, origin);
  if (method === "GET" && path === "/api/v1/products") {
    const list = filterProducts(url.searchParams);
    const page = Number(url.searchParams.get("page") ?? 1);
    const pageSize = Number(url.searchParams.get("pageSize") ?? 24);
    const start = (Math.max(1, page) - 1) * pageSize;
    return sendJson(response, 200, list.slice(start, start + pageSize), origin);
  }
  if (method === "GET" && /^\/api\/v1\/products\/[^/]+\/reviews$/.test(path)) {
    return sendJson(response, 200, { reviews: [], summary: { count: 0, averageRating: null } }, origin);
  }
  if (method === "GET" && /^\/api\/v1\/products\/[^/]+\/questions$/.test(path)) {
    return sendJson(response, 200, { questions: [], summary: { count: 0, answeredCount: 0 } }, origin);
  }
  const productMatch = path.match(/^\/api\/v1\/products\/([^/]+)$/);
  if (method === "GET" && productMatch) {
    const product = products.find((item) => item.slug === decodeURIComponent(productMatch[1]));
    if (product) return sendJson(response, 200, product, origin);
    return sendJson(response, 404, { statusCode: 404, message: "محصول یافت نشد" }, origin);
  }

  if (method === "POST" && path === "/api/v1/auth/register") {
    const body = await readJson(request);
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (fullName.length < 2) return sendJson(response, 400, { statusCode: 400, message: "نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد." }, origin);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(response, 400, { statusCode: 400, message: "ایمیل معتبر وارد کنید." }, origin);
    if (password.length < 10) return sendJson(response, 400, { statusCode: 400, message: "رمز عبور باید حداقل ۱۰ کاراکتر باشد." }, origin);
    if (state.users.some((user) => user.email === email)) return sendJson(response, 409, { statusCode: 409, message: "این ایمیل قبلاً ثبت شده است." }, origin);
    const user = { id: randomUUID(), fullName, email, password, roles: ["Customer"], emailVerifiedAt: null };
    state.users.push(user);
    return sendJson(response, 201, { user: publicUser(user) }, origin, sessionHeaders(user));
  }

  if (method === "POST" && path === "/api/v1/auth/login") {
    const body = await readJson(request);
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const user = state.users.find((item) => item.email === email && item.password === password);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "ایمیل یا رمز عبور نادرست است." }, origin);
    return sendJson(response, 200, { user: publicUser(user) }, origin, sessionHeaders(user));
  }

  if (method === "POST" && path === "/api/v1/auth/logout") {
    return sendJson(response, 200, { success: true }, origin, clearedSessionHeaders());
  }

  if (method === "POST" && path === "/api/v1/auth/refresh") {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "نشست منقضی شده است." }, origin);
    return sendJson(response, 200, { success: true }, origin, sessionHeaders(user));
  }

  if (method === "GET" && path === "/api/v1/auth/me") {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "برای مشاهدهٔ حساب باید وارد شوید." }, origin);
    return sendJson(response, 200, publicUser(user), origin);
  }

  if (method === "POST" && path === "/api/v1/auth/verification/request") {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "برای این عملیات باید وارد شوید." }, origin);
    return sendJson(response, 200, { success: true, verificationToken: "mock-verification-token-123456" }, origin);
  }

  const isAccountRoute = path === "/api/v1/cart"
    || path.startsWith("/api/v1/cart/")
    || path === "/api/v1/me/wishlist"
    || path.startsWith("/api/v1/me/wishlist/")
    || path.startsWith("/api/v1/me/addresses");
  if (isAccountRoute) {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "برای این عملیات باید وارد حساب کاربری شوید." }, origin);

    if (method === "GET" && path === "/api/v1/cart") return sendJson(response, 200, cartPayload(user.id), origin);

    if (method === "POST" && path === "/api/v1/cart/items") {
      const body = await readJson(request);
      const product = productBySlug.get(String(body.productSlug ?? ""));
      const quantity = Number(body.quantity ?? 0);
      if (!product) return sendJson(response, 404, { statusCode: 404, message: "محصول یافت نشد." }, origin);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return sendJson(response, 400, { statusCode: 400, message: "تعداد محصول باید بین ۱ تا ۹۹ باشد." }, origin);
      }
      getCart(user.id).set(product.slug, quantity);
      return sendJson(response, 200, cartPayload(user.id), origin);
    }

    const cartItemMatch = path.match(/^\/api\/v1\/cart\/items\/([^/]+)$/);
    if (method === "DELETE" && cartItemMatch) {
      getCart(user.id).delete(decodeURIComponent(cartItemMatch[1]));
      return sendJson(response, 200, cartPayload(user.id), origin);
    }

    if (method === "GET" && path === "/api/v1/me/wishlist") return sendJson(response, 200, wishlistPayload(user.id), origin);

    const wishlistMatch = path.match(/^\/api\/v1\/me\/wishlist\/([^/]+)$/);
    if (wishlistMatch) {
      const slug = decodeURIComponent(wishlistMatch[1]);
      if (method === "POST") {
        if (!productBySlug.has(slug)) return sendJson(response, 404, { statusCode: 404, message: "محصول یافت نشد." }, origin);
        getWishlist(user.id).add(slug);
        return sendJson(response, 200, wishlistPayload(user.id), origin);
      }
      if (method === "DELETE") {
        getWishlist(user.id).delete(slug);
        return sendJson(response, 200, wishlistPayload(user.id), origin);
      }
    }

    if (method === "GET" && path === "/api/v1/me/addresses") return sendJson(response, 200, getAddresses(user.id), origin);

    if (method === "POST" && path === "/api/v1/me/addresses") {
      const body = await readJson(request);
      const fields = [
        ["recipientName", 2],
        ["phone", 7],
        ["province", 2],
        ["city", 2],
        ["postalCode", 3],
        ["addressLine", 5],
      ];
      for (const [field, minLength] of fields) {
        if (String(body[field] ?? "").trim().length < minLength) {
          return sendJson(response, 400, { statusCode: 400, message: "اطلاعات آدرس کامل نیست." }, origin);
        }
      }
      const address = {
        id: randomUUID(),
        recipientName: String(body.recipientName).trim(),
        phone: String(body.phone).trim(),
        province: String(body.province).trim(),
        city: String(body.city).trim(),
        postalCode: String(body.postalCode).trim(),
        addressLine: String(body.addressLine).trim(),
        isDefault: Boolean(body.isDefault),
      };
      const list = getAddresses(user.id);
      if (address.isDefault) for (const item of list) item.isDefault = false;
      list.push(address);
      return sendJson(response, 201, address, origin);
    }

    const addressMatch = path.match(/^\/api\/v1\/me\/addresses\/([^/]+)$/);
    if (addressMatch) {
      const addressId = decodeURIComponent(addressMatch[1]);
      const list = getAddresses(user.id);
      const index = list.findIndex((item) => item.id === addressId);
      if (index === -1) return sendJson(response, 404, { statusCode: 404, message: "آدرس یافت نشد" }, origin);

      if (method === "PATCH") {
        const body = await readJson(request);
        const current = list[index];
        if (body.isDefault === true) for (const item of list) item.isDefault = false;
        const next = {
          ...current,
          ...(body.recipientName !== undefined ? { recipientName: String(body.recipientName).trim() } : {}),
          ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
          ...(body.province !== undefined ? { province: String(body.province).trim() } : {}),
          ...(body.city !== undefined ? { city: String(body.city).trim() } : {}),
          ...(body.postalCode !== undefined ? { postalCode: String(body.postalCode).trim() } : {}),
          ...(body.addressLine !== undefined ? { addressLine: String(body.addressLine).trim() } : {}),
          ...(body.isDefault !== undefined ? { isDefault: Boolean(body.isDefault) } : {}),
        };
        list[index] = next;
        return sendJson(response, 200, next, origin);
      }
      if (method === "DELETE") {
        const wasDefault = list[index].isDefault;
        list.splice(index, 1);
        if (wasDefault && list.length > 0) list[0].isDefault = true;
        return sendJson(response, 200, { success: true }, origin);
      }
    }
  }

  const isOrderRoute = path === "/api/v1/orders" || path.startsWith("/api/v1/me/orders");
  if (isOrderRoute) {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "برای مشاهده یا ثبت سفارش باید وارد حساب کاربری شوید." }, origin);

    if (method === "POST" && path === "/api/v1/orders") {
      const body = await readJson(request);
      const cart = cartPayload(user.id);
      if (cart.length === 0) return sendJson(response, 400, { statusCode: 400, message: "سبد خرید خالی است." }, origin);
      const address = getAddresses(user.id).find((item) => item.id === body.addressId);
      if (!address) return sendJson(response, 400, { statusCode: 400, message: "آدرس تحویل یافت نشد." }, origin);

      const items = cart.map((item) => ({
        productSlug: item.productSlug,
        productName: item.name,
        weight: item.weight,
        unitPriceToman: item.priceToman ?? 0,
        quantity: item.quantity,
        lineTotalToman: (item.priceToman ?? 0) * item.quantity,
      }));
      const subtotalToman = items.reduce((sum, item) => sum + item.lineTotalToman, 0);
      const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
      let discountToman = 0;
      if (couponCode) {
        if (couponCode !== "KHATOON10") {
          return sendJson(response, 400, { statusCode: 400, message: "کد تخفیف نامعتبر یا منقضی شده است." }, origin);
        }
        discountToman = Math.floor(subtotalToman * 0.1);
      }
      const shippingCostToman = 0;
      const totalToman = subtotalToman - discountToman + shippingCostToman;
      state.orderSequence += 1;
      const order = {
        id: randomUUID(),
        orderNumber: `KH-${state.orderSequence}`,
        userId: user.id,
        status: "pending",
        paymentStatus: "unpaid",
        subtotalToman,
        discountToman,
        couponCode,
        shippingCostToman,
        totalToman,
        createdAt: new Date().toISOString(),
        items,
        address: {
          recipientName: address.recipientName,
          phone: address.phone,
          province: address.province,
          city: address.city,
          postalCode: address.postalCode,
          addressLine: address.addressLine,
        },
        customer: { fullName: user.fullName, email: user.email },
        shipment: null,
      };
      state.orders.push(order);
      getCart(user.id).clear();
      return sendJson(response, 201, orderDetail(order), origin);
    }

    if (method === "GET" && path === "/api/v1/me/orders") {
      return sendJson(response, 200, sortedOrders().filter((order) => order.userId === user.id).map(orderSummary), origin);
    }

    const myOrderMatch = path.match(/^\/api\/v1\/me\/orders\/([^/]+)$/);
    if (method === "GET" && myOrderMatch) {
      const order = state.orders.find((item) => item.id === decodeURIComponent(myOrderMatch[1]) && item.userId === user.id);
      if (!order) return sendJson(response, 404, { statusCode: 404, message: "سفارش یافت نشد." }, origin);
      return sendJson(response, 200, orderDetail(order), origin);
    }
  }

  if (path.startsWith("/api/v1/admin/")) {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { statusCode: 401, message: "برای این بخش باید وارد حساب مدیر شوید." }, origin);
    if (!isAdmin(user)) return sendJson(response, 403, { statusCode: 403, message: "حساب شما مجوز دسترسی به این بخش را ندارد." }, origin);

    if (method === "GET" && path === "/api/v1/admin/banners") {
      return sendJson(response, 200, [], origin);
    }

    if (method === "GET" && path === "/api/v1/admin/catalog/products") {
      return sendJson(response, 200, products.map(adminProduct), origin);
    }

    if (method === "POST" && path === "/api/v1/admin/catalog/products") {
      const body = await readJson(request);
      const slug = String(body.slug ?? "").trim();
      if (!slug) return sendJson(response, 400, { statusCode: 400, message: "شناسهٔ محصول الزامی است." }, origin);
      if (products.some((item) => item.slug === slug)) {
        return sendJson(response, 409, { statusCode: 409, message: "محصولی با این شناسه از قبل وجود دارد." }, origin);
      }
      const resolved = resolveSubcategory(String(body.subcategorySlug ?? ""));
      if (!resolved) return sendJson(response, 400, { statusCode: 400, message: "زیر‌دستهٔ انتخاب‌شده معتبر نیست." }, origin);
      const product = {
        slug,
        name: String(body.name ?? "").trim(),
        categorySlug: resolved.category.slug,
        categoryName: resolved.category.name,
        subcategorySlug: resolved.subcategory.slug,
        subcategoryName: resolved.subcategory.name,
        tone: resolved.category.tone,
        symbol: resolved.category.symbol,
        priceToman: body.priceToman ?? null,
        weight: body.weight ?? null,
        description: body.description ?? null,
        imageUrl: body.imageUrl ?? null,
        ingredients: body.ingredients ?? null,
        allergens: body.allergens ?? null,
        storageInstructions: body.storageInstructions ?? null,
        usageInstructions: body.usageInstructions ?? null,
        shelfLife: body.shelfLife ?? null,
        isPublished: body.isPublished ?? true,
        sortOrder: Number(body.sortOrder ?? products.length),
      };
      products.push(product);
      productBySlug.set(product.slug, product);
      return sendJson(response, 201, product, origin);
    }

    const adminProductMatch = path.match(/^\/api\/v1\/admin\/catalog\/products\/([^/]+)$/);
    if (adminProductMatch) {
      const slug = decodeURIComponent(adminProductMatch[1]);
      const index = products.findIndex((item) => item.slug === slug);
      if (index === -1) return sendJson(response, 404, { statusCode: 404, message: "محصول یافت نشد." }, origin);

      if (method === "PATCH") {
        const body = await readJson(request);
        const current = products[index];
        const next = {
          ...current,
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(body.priceToman !== undefined ? { priceToman: body.priceToman } : {}),
          ...(body.weight !== undefined ? { weight: body.weight } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
          ...(body.ingredients !== undefined ? { ingredients: body.ingredients } : {}),
          ...(body.allergens !== undefined ? { allergens: body.allergens } : {}),
          ...(body.storageInstructions !== undefined ? { storageInstructions: body.storageInstructions } : {}),
          ...(body.usageInstructions !== undefined ? { usageInstructions: body.usageInstructions } : {}),
          ...(body.shelfLife !== undefined ? { shelfLife: body.shelfLife } : {}),
          ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
          ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        };
        if (body.subcategorySlug !== undefined) {
          const resolved = resolveSubcategory(String(body.subcategorySlug));
          if (!resolved) return sendJson(response, 400, { statusCode: 400, message: "زیر‌دستهٔ انتخاب‌شده معتبر نیست." }, origin);
          next.categorySlug = resolved.category.slug;
          next.categoryName = resolved.category.name;
          next.subcategorySlug = resolved.subcategory.slug;
          next.subcategoryName = resolved.subcategory.name;
          next.tone = resolved.category.tone;
          next.symbol = resolved.category.symbol;
        }
        products[index] = next;
        productBySlug.set(slug, next);
        return sendJson(response, 200, next, origin);
      }

      if (method === "DELETE") {
        products.splice(index, 1);
        productBySlug.delete(slug);
        return sendJson(response, 200, { success: true }, origin);
      }
    }

    if (method === "POST" && path === "/api/v1/admin/uploads/image") {
      await drainRequest(request);
      return sendJson(response, 201, {
        url: `http://localhost:${PORT}/uploads/mock-image.png`,
        fileName: "mock-image.png",
        sizeBytes: 1024,
        mimeType: "image/png",
      }, origin);
    }

    if (method === "GET" && path === "/api/v1/admin/reports/dashboard") {
      return sendJson(response, 200, dashboardPayload(), origin);
    }

    if (method === "GET" && path === "/api/v1/admin/orders") {
      return sendJson(response, 200, sortedOrders().map(adminOrder), origin);
    }

    const statusMatch = path.match(/^\/api\/v1\/admin\/orders\/([^/]+)\/status$/);
    if (method === "PATCH" && statusMatch) {
      const order = state.orders.find((item) => item.id === decodeURIComponent(statusMatch[1]));
      if (!order) return sendJson(response, 404, { statusCode: 404, message: "سفارش یافت نشد." }, origin);
      const body = await readJson(request);
      if (!orderStatuses.includes(body.status)) {
        return sendJson(response, 400, { statusCode: 400, message: "وضعیت سفارش معتبر نیست." }, origin);
      }
      if (body.paymentStatus && !paymentStatuses.includes(body.paymentStatus)) {
        return sendJson(response, 400, { statusCode: 400, message: "وضعیت پرداخت معتبر نیست." }, origin);
      }
      order.status = body.status;
      if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
      if (body.carrier || body.trackingNumber) {
        order.shipment = {
          status: order.status,
          carrier: body.carrier ?? order.shipment?.carrier ?? null,
          trackingNumber: body.trackingNumber ?? order.shipment?.trackingNumber ?? null,
        };
      }
      return sendJson(response, 200, { id: order.id, status: order.status, paymentStatus: order.paymentStatus }, origin);
    }
  }

  return sendJson(response, 404, { statusCode: 404, message: "Not found" }, origin);
});

server.listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}`);
});
