import { test, expect } from "@playwright/test";
import { ADMIN, CUSTOMER, apiCreateOrder, apiLogin, resetMockApi } from "./support";

test.beforeEach(async ({ request }) => {
  await resetMockApi(request);
});

test("guest sees the admin sign-in message", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "داشبورد مدیریت" })).toBeVisible();
  await expect(page.getByText("برای دیدن داشبورد باید وارد حساب مدیر شوید.")).toBeVisible();
});

test("customer without admin role is denied access to the dashboard", async ({ page }) => {
  await apiLogin(page.request, CUSTOMER);
  await page.goto("/admin");
  await expect(page.getByText("حساب شما مجوز مشاهدهٔ گزارش‌های مدیریتی را ندارد.")).toBeVisible();
});

test("admin reviews the dashboard and updates an order with shipping details", async ({ page }) => {
  const order = await apiCreateOrder(page, CUSTOMER);
  await page.context().clearCookies();
  await apiLogin(page.request, ADMIN);

  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "داشبورد مدیریت" })).toBeVisible();
  await expect(page.locator(".dashboard-kpi", { hasText: "سفارش در انتظار تأیید" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "آخرین سفارش‌ها" })).toBeVisible();
  await expect(page.locator(".admin-products-table").getByText(order.orderNumber)).toBeVisible();

  await page.goto("/admin/orders");
  await expect(page.getByRole("heading", { level: 1, name: "مدیریت سفارش‌ها" })).toBeVisible();
  const card = page.locator(".admin-order-card", { hasText: order.orderNumber });
  await expect(card).toBeVisible();
  await expect(card.getByText("مشتری آزمایشی")).toBeVisible();

  await card.getByLabel("وضعیت سفارش").selectOption("confirmed");
  await card.getByLabel("وضعیت پرداخت").selectOption("paid");
  await card.getByLabel("شرکت حمل").fill("پست پیشتاز");
  await card.getByLabel("شماره پیگیری").fill("TRK-1001");
  await card.getByRole("button", { name: "ذخیرهٔ تغییرات" }).click();

  await expect(page.getByText(`سفارش ${order.orderNumber} به‌روزرسانی شد.`)).toBeVisible();
  await expect(card.getByText("تأیید شده · پرداخت‌شده")).toBeVisible();
});

test("admin uploads a banner image and invalid files are rejected before upload", async ({ page }) => {
  await apiLogin(page.request, ADMIN);
  await page.goto("/admin/banners");
  await expect(page.getByRole("heading", { level: 1, name: "بنرهای کمپین" })).toBeVisible();

  const uploadInput = page.getByLabel("بارگذاری تصویر");
  await uploadInput.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("not an image") });
  await expect(page.getByText("فقط تصویر JPEG، PNG یا WebP مجاز است.")).toBeVisible();
  await expect(page.getByLabel("نشانی تصویر")).toHaveValue("");

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  );
  await uploadInput.setInputFiles({ name: "banner.png", mimeType: "image/png", buffer: png });

  await expect(page.getByText("تصویر بارگذاری شد.")).toBeVisible();
  await expect(page.getByLabel("نشانی تصویر")).toHaveValue("http://localhost:4100/uploads/mock-image.png");
});

test("admin saves a product with an uploaded image, sees it in the storefront, and can remove the image", async ({ page }) => {
  await apiLogin(page.request, ADMIN);
  await page.goto("/admin/catalog");
  await expect(page.getByRole("heading", { level: 1, name: "کاتالوگ محصولات" })).toBeVisible();

  await page.getByLabel("شناسهٔ محصول (slug)").fill("real-image-product");
  await page.getByLabel("نام محصول").fill("محصول تصویر واقعی");
  await page.getByLabel("زیر‌دسته").selectOption("single-spices");
  await page.getByLabel("قیمت (تومان)").fill("150000");
  await page.getByLabel("وزن یا بسته‌بندی").fill("۱۰۰ گرم");
  await page.getByLabel("توضیحات").fill("محصول آزمایشی برای بررسی تصویر واقعی");

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  );
  await page.getByLabel("بارگذاری تصویر").setInputFiles({ name: "product.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText("تصویر بارگذاری شد.")).toBeVisible();
  await expect(page.getByLabel("نشانی تصویر")).toHaveValue("http://localhost:4100/uploads/mock-image.png");

  await page.getByRole("button", { name: "افزودن محصول" }).click();
  await expect(page.getByText("اطلاعات محصول ذخیره شد.")).toBeVisible();

  const createdRow = page.locator(".admin-products-table tr", { hasText: "محصول تصویر واقعی" });
  await expect(createdRow).toBeVisible();
  await expect(createdRow.locator("img.admin-product-thumb")).toHaveAttribute("src", "http://localhost:4100/uploads/mock-image.png");

  await page.goto("/products/real-image-product");
  await expect(page.getByRole("heading", { level: 1, name: "محصول تصویر واقعی" })).toBeVisible();
  await expect(page.locator(".gallery-img")).toHaveAttribute("src", "http://localhost:4100/uploads/mock-image.png");

  await page.goto("/admin/catalog");
  const editRow = page.locator(".admin-products-table tr", { hasText: "محصول تصویر واقعی" });
  await editRow.getByRole("button", { name: "ویرایش" }).click();
  await expect(page.getByLabel("نشانی تصویر")).toHaveValue("http://localhost:4100/uploads/mock-image.png");

  await page.getByRole("button", { name: "حذف تصویر" }).click();
  await expect(page.getByLabel("نشانی تصویر")).toHaveValue("");
  await page.getByRole("button", { name: "ذخیرهٔ تغییرات" }).click();
  await expect(page.getByText("اطلاعات محصول ذخیره شد.")).toBeVisible();
  await expect(page.locator(".admin-products-table tr", { hasText: "محصول تصویر واقعی" })).toContainText("بدون تصویر");
});
