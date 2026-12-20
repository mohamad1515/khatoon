import { test, expect } from "@playwright/test";

const visualPages = [
  { name: "home", path: "/" },
  { name: "products", path: "/products" },
  { name: "category-spices", path: "/categories/spices" },
  { name: "product-saffron", path: "/products/saffron" },
];

for (const { name, path } of visualPages) {
  test(`visual regression: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    await page.waitForLoadState("load");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(250);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.02,
    });
  });
}
