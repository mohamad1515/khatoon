import { test, expect, type Page } from "@playwright/test";
import { API_URL, CUSTOMER, addressInput, apiLogin, resetMockApi } from "./support";

const secondAddress = {
  recipientName: "علی رضایی",
  phone: "09121111111",
  province: "اصفهان",
  city: "اصفهان",
  postalCode: "9876543210",
  addressLine: "خیابان چهارباغ، پلاک ۸",
  isDefault: false,
};

async function seedAddresses(page: Page) {
  await apiLogin(page.request, CUSTOMER);
  for (const address of [addressInput, secondAddress]) {
    const response = await page.request.post(`${API_URL}/api/v1/me/addresses`, { data: address });
    expect(response.ok()).toBeTruthy();
  }
}

test.beforeEach(async ({ request }) => {
  await resetMockApi(request);
});

test("customer edits an address and changes the default address", async ({ page }) => {
  await seedAddresses(page);
  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1, name: "حساب من" })).toBeVisible();

  const saraCard = page.locator(".address-grid .card", { hasText: "سارا محمدی" });
  await expect(saraCard).toBeVisible();
  await saraCard.getByRole("button", { name: "ویرایش" }).click();

  const editForm = page.getByRole("form", { name: "ویرایش آدرس سارا محمدی" });
  await expect(editForm).toBeVisible();
  await editForm.getByLabel("شهر").fill("کرج");
  await editForm.getByLabel("آدرس کامل").fill("خیابان شهید بهشتی، پلاک ۲۰");
  await editForm.getByRole("button", { name: "ذخیرهٔ آدرس" }).click();

  await expect(page.getByText("آدرس به‌روزرسانی شد.")).toBeVisible();
  const updatedCard = page.locator(".address-grid .card", { hasText: "سارا محمدی" });
  await expect(updatedCard).toContainText("تهران، کرج");
  await expect(updatedCard).toContainText("خیابان شهید بهشتی، پلاک ۲۰");

  const aliCard = page.locator(".address-grid .card", { hasText: "علی رضایی" });
  await aliCard.getByRole("button", { name: "پیش‌فرض کردن" }).click();
  await expect(page.getByText("آدرس پیش‌فرض تغییر کرد.")).toBeVisible();
  await expect(aliCard.getByText("پیش‌فرض", { exact: true })).toBeVisible();
  await expect(updatedCard.getByText("پیش‌فرض", { exact: true })).toHaveCount(0);
});

test("customer deletes an address after confirming", async ({ page }) => {
  await seedAddresses(page);
  await page.goto("/account");

  const aliCard = page.locator(".address-grid .card", { hasText: "علی رضایی" });
  await expect(aliCard).toBeVisible();
  await aliCard.getByRole("button", { name: "حذف", exact: true }).click();
  await expect(aliCard.getByRole("button", { name: "تأیید حذف" })).toBeVisible();
  await aliCard.getByRole("button", { name: "تأیید حذف" }).click();

  await expect(page.getByText("آدرس حذف شد.")).toBeVisible();
  await expect(page.locator(".address-grid .card", { hasText: "علی رضایی" })).toHaveCount(0);
  await expect(page.locator(".address-grid .card", { hasText: "سارا محمدی" })).toBeVisible();
});
