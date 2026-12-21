import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const API_URL = process.env.MOCK_API_URL ?? "http://localhost:4100";

export const CUSTOMER = { email: "customer@khatoon.test", password: "khatoon1234", fullName: "مشتری آزمایشی" };
export const ADMIN = { email: "admin@khatoon.test", password: "khatoon1234", fullName: "مدیر خاتون" };

export const addressInput = {
  recipientName: "سارا محمدی",
  phone: "09120000000",
  province: "تهران",
  city: "تهران",
  postalCode: "1234567890",
  addressLine: "خیابان آزادی، پلاک ۱۲",
  isDefault: true,
};

/** Resets the in-memory mock API state so every test starts from the seeded users. */
export async function resetMockApi(request: APIRequestContext) {
  const response = await request.post(`${API_URL}/__test__/reset`);
  expect(response.ok()).toBeTruthy();
}

/** Logs in through the mock API; `page.request` shares cookies with the browser context. */
export async function apiLogin(request: APIRequestContext, credentials: { email: string; password: string }) {
  const response = await request.post(`${API_URL}/api/v1/auth/login`, { data: credentials });
  expect(response.ok()).toBeTruthy();
}

/** Creates a paid-ready pending order for the given customer through the mock API. */
export async function apiCreateOrder(page: Page, credentials: { email: string; password: string }) {
  await apiLogin(page.request, credentials);
  const cartResponse = await page.request.post(`${API_URL}/api/v1/cart/items`, {
    data: { productSlug: "saffron", quantity: 2 },
  });
  expect(cartResponse.ok()).toBeTruthy();
  const addressResponse = await page.request.post(`${API_URL}/api/v1/me/addresses`, { data: addressInput });
  expect(addressResponse.ok()).toBeTruthy();
  const address = (await addressResponse.json()) as { id: string };
  const orderResponse = await page.request.post(`${API_URL}/api/v1/orders`, {
    data: { addressId: address.id },
  });
  expect(orderResponse.ok()).toBeTruthy();
  return (await orderResponse.json()) as { id: string; orderNumber: string };
}

/** Signs in through the real login form so the full client flow is exercised. */
export async function loginWithForm(page: Page, credentials: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("ایمیل").fill(credentials.email);
  await page.getByLabel("رمز عبور", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: /ورود به حساب/ }).click();
  await expect(page).not.toHaveURL(/\/login/);
}
