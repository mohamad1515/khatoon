import { test, expect } from "@playwright/test";
import { CUSTOMER, loginWithForm, resetMockApi } from "./support";

test.beforeEach(async ({ request }) => {
  await resetMockApi(request);
});

test("visitor can register and lands on the storefront signed in", async ({ page }) => {
  const email = `negar-${Date.now()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("نام و نام خانوادگی").fill("نگار کریمی");
  await page.getByLabel("ایمیل").fill(email);
  await page.getByLabel("رمز عبور", { exact: true }).fill("khatoon12345");
  await page.getByLabel("تکرار رمز عبور").fill("khatoon12345");
  await page.getByRole("button", { name: /ساخت حساب/ }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "حساب کاربری" })).toBeVisible();

  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1, name: "حساب من" })).toBeVisible();
  await expect(page.getByText("نگار کریمی")).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
});

test("customer can sign in from the login page and see the account panel", async ({ page }) => {
  await loginWithForm(page, CUSTOMER);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "حساب کاربری" })).toBeVisible();

  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1, name: "حساب من" })).toBeVisible();
  await expect(page.getByText(CUSTOMER.fullName)).toBeVisible();
  await expect(page.getByText(CUSTOMER.email)).toBeVisible();
});

test("wrong credentials show an accessible error without leaving the login page", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("ایمیل").fill(CUSTOMER.email);
  await page.getByLabel("رمز عبور", { exact: true }).fill("wrong-password-1");
  await page.getByRole("button", { name: /ورود به حساب/ }).click();

  await expect(page.locator("p.form-error")).toContainText("ایمیل یا رمز عبور نادرست است");
  await expect(page).toHaveURL(/\/login$/);
});

test("guest checkout sends the visitor to login and returns to checkout afterwards", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "برای تکمیل خرید وارد حساب شو" })).toBeVisible();

  await page.getByRole("link", { name: "ورود به حساب" }).click();
  await expect(page).toHaveURL(/\/login\?next=(?:%2F|\/)checkout$/);

  await page.getByLabel("ایمیل").fill(CUSTOMER.email);
  await page.getByLabel("رمز عبور", { exact: true }).fill(CUSTOMER.password);
  await page.getByRole("button", { name: /ورود به حساب/ }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByRole("heading", { level: 1, name: "تکمیل خرید" })).toBeVisible();
  await expect(page.getByText("سبد پایدار خالی است.")).toBeVisible();
});

test("signed-in customer can sign out from the account page", async ({ page }) => {
  await loginWithForm(page, CUSTOMER);
  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1, name: "حساب من" })).toBeVisible();

  await page.evaluate(() => {
    localStorage.setItem("khatoon-cart", JSON.stringify({ saffron: 2 }));
    localStorage.setItem("khatoon-favorites", JSON.stringify(["saffron"]));
  });

  await page.getByRole("button", { name: "خروج از حساب" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "ورود / ثبت‌نام" })).toBeVisible();
  const storage = await page.evaluate(() => ({
    cart: localStorage.getItem("khatoon-cart"),
    favorites: localStorage.getItem("khatoon-favorites"),
  }));
  expect(storage).toEqual({ cart: "{}", favorites: "[]" });

  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "وارد حسابت نشده‌ای" })).toBeVisible();
});

test("signed-in customer can sign out from the header", async ({ page }) => {
  await loginWithForm(page, CUSTOMER);
  await expect(page.getByRole("link", { name: "حساب کاربری" })).toBeVisible();

  await page.getByRole("button", { name: "خروج", exact: true }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "ورود / ثبت‌نام" })).toBeVisible();
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "وارد حسابت نشده‌ای" })).toBeVisible();
});
