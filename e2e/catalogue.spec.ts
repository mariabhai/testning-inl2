import { expect, test } from "@playwright/test";

test("en besökare kan öppna en produkt från katalogen", async ({ page }) => {
  await page.goto("/produkter");

  const product = page.locator(".product-card").first();
  const name = await product.getByRole("heading").innerText();
  await product.getByRole("link").click();

  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
});
