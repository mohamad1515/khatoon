import http from "node:http";

const PORT = Number(process.env.MOCK_API_PORT ?? 4100);
const WEB_ORIGIN = process.env.MOCK_WEB_ORIGIN ?? "http://localhost:3100";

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
};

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

function sendJson(response, status, payload, origin) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Vary": "Origin",
  });
  response.end(JSON.stringify(payload));
}

const server = http.createServer((request, response) => {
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

  if (path === "/api/v1/health") return sendJson(response, 200, { status: "ok", timestamp: new Date().toISOString() }, origin);
  if (path === "/api/v1/categories") return sendJson(response, 200, categories, origin);
  if (path === "/api/v1/settings/public") return sendJson(response, 200, publicSettings, origin);
  if (path === "/api/v1/banners") return sendJson(response, 200, [], origin);
  if (path === "/api/v1/products/count") return sendJson(response, 200, filterProducts(url.searchParams).length, origin);
  if (path === "/api/v1/products") {
    const list = filterProducts(url.searchParams);
    const page = Number(url.searchParams.get("page") ?? 1);
    const pageSize = Number(url.searchParams.get("pageSize") ?? 24);
    const start = (Math.max(1, page) - 1) * pageSize;
    return sendJson(response, 200, list.slice(start, start + pageSize), origin);
  }
  if (/^\/api\/v1\/products\/[^/]+\/reviews$/.test(path)) {
    return sendJson(response, 200, { reviews: [], summary: { count: 0, averageRating: null } }, origin);
  }
  if (/^\/api\/v1\/products\/[^/]+\/questions$/.test(path)) {
    return sendJson(response, 200, { questions: [], summary: { count: 0, answeredCount: 0 } }, origin);
  }
  const productMatch = path.match(/^\/api\/v1\/products\/([^/]+)$/);
  if (productMatch) {
    const product = products.find((item) => item.slug === decodeURIComponent(productMatch[1]));
    if (product) return sendJson(response, 200, product, origin);
    return sendJson(response, 404, { statusCode: 404, message: "محصول یافت نشد" }, origin);
  }
  return sendJson(response, 404, { statusCode: 404, message: "Not found" }, origin);
});

server.listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}`);
});
