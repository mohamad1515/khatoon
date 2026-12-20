import { test, expect } from "@playwright/test";

test("home page shows hero, categories, and featured products", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("عطرِ خانه");
  await expect(page.locator("#cat-title")).toContainText("امروز؟");
  await expect(page.locator(".category-grid").getByRole("link", { name: /ادویه/ }).first()).toBeVisible();
  await expect(page.locator(".pcard", { hasText: "زعفران ممتاز" }).first()).toBeVisible();
});

test("visitor can open a product from the catalogue", async ({ page }) => {
  await page.goto("/products");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("محصولات");
  await page.locator(".pcard", { hasText: "زعفران ممتاز" }).getByRole("link", { name: "زعفران ممتاز", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/saffron$/);
  await expect(page.getByRole("heading", { level: 1, name: "زعفران ممتاز" })).toBeVisible();
  await expect(page.locator(".pdp-price")).toContainText("تومان");
});

test("category page lists products in that category", async ({ page }) => {
  await page.goto("/categories/spices");
  await expect(page.getByRole("heading", { level: 1, name: "ادویه" })).toBeVisible();
  await expect(page.locator(".pcard", { hasText: "دارچین" }).first()).toBeVisible();
  await expect(page.locator(".pcard", { hasText: "رب گوجه خانگی" })).toHaveCount(0);
});

test("search query narrows the catalogue results", async ({ page }) => {
  await page.goto(`/products?q=${encodeURIComponent("دارچین")}`);
  await expect(page.locator(".pcard", { hasText: "دارچین" }).first()).toBeVisible();
  await expect(page.locator(".pcard", { hasText: "زعفران ممتاز" })).toHaveCount(0);
});

test("guest can add a product to the temporary cart", async ({ page }) => {
  await page.goto("/products/saffron");
  await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
  await expect(page.getByText(/به سبد موقت اضافه شد/)).toBeVisible();
  await expect(page.locator(".in-cart")).toContainText("در سبد شما");
});

test("unknown product renders the not-found page with a 404 status", async ({ page }) => {
  const response = await page.goto("/products/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("پیدا نشد")).toBeVisible();
});
