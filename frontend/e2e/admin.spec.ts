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
