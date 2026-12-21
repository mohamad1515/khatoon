import { test, expect } from "@playwright/test";
import { CUSTOMER, apiLogin, resetMockApi } from "./support";

test.beforeEach(async ({ request }) => {
  await resetMockApi(request);
});

test("signed-in customer registers an address, applies a coupon and places an order", async ({ page }) => {
  await apiLogin(page.request, CUSTOMER);

  await page.goto("/products/saffron");
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  await expect(page.getByText(/به سبد خرید اضافه شد/)).toBeVisible();

  await page.goto("/checkout");
  await expect(page.getByRole("heading", { level: 1, name: "تکمیل خرید" })).toBeVisible();
  await expect(page.getByText("زعفران ممتاز")).toBeVisible();

  await page.getByLabel("نام گیرنده").fill("سارا محمدی");
  await page.getByLabel("شمارهٔ تماس").fill("09120000000");
  await page.getByLabel("استان").fill("تهران");
  await page.getByLabel("شهر").fill("تهران");
  await page.getByLabel("کد پستی").fill("1234567890");
  await page.getByLabel("آدرس کامل").fill("خیابان آزادی، پلاک ۱۲");
  await page.getByRole("button", { name: "ثبت آدرس", exact: true }).click();
  await expect(page.getByText("آدرس جدید ثبت شد.")).toBeVisible();

  await page.getByLabel("کد تخفیف").fill("khatoon10");
  await expect(page.getByLabel("کد تخفیف")).toHaveValue("KHATOON10");

  await page.getByRole("button", { name: "ثبت سفارش بدون پرداخت" }).click();
  await expect(page.getByText("ثبت سفارش انجام شد")).toBeVisible();
  await expect(page.getByRole("heading", { name: /شمارهٔ سفارش KH-\d+/ })).toBeVisible();
  await expect(page.getByText("تخفیف (KHATOON10)")).toBeVisible();

  await page.getByRole("link", { name: "مشاهدهٔ جزئیات سفارش" }).click();
  await expect(page).toHaveURL(/\/account\/orders\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name: /KH-\d+/ })).toBeVisible();
  await expect(page.getByText("زعفران ممتاز")).toBeVisible();
});

test("invalid coupon keeps the order on the checkout page with an error", async ({ page }) => {
  await apiLogin(page.request, CUSTOMER);

  await page.goto("/products/cinnamon");
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  await expect(page.getByText(/به سبد خرید اضافه شد/)).toBeVisible();

  await page.goto("/checkout");
  await page.getByLabel("نام گیرنده").fill("سارا محمدی");
  await page.getByLabel("شمارهٔ تماس").fill("09120000000");
  await page.getByLabel("استان").fill("تهران");
  await page.getByLabel("شهر").fill("تهران");
  await page.getByLabel("کد پستی").fill("1234567890");
  await page.getByLabel("آدرس کامل").fill("خیابان آزادی، پلاک ۱۲");
  await page.getByRole("button", { name: "ثبت آدرس", exact: true }).click();
  await expect(page.getByText("آدرس جدید ثبت شد.")).toBeVisible();

  await page.getByLabel("کد تخفیف").fill("NOPE123");
  await page.getByRole("button", { name: "ثبت سفارش بدون پرداخت" }).click();

  await expect(page.locator("p.form-error")).toContainText("کد تخفیف نامعتبر یا منقضی شده است");
  await expect(page.getByRole("heading", { level: 1, name: "تکمیل خرید" })).toBeVisible();
});
