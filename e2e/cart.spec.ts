import { expect, test } from "@playwright/test";

test("en besökare kan lägga en produkt i varukorgen", async ({ page }) => {
  await page.goto("/produkter");

  const product = page
    .locator(".product-card")
    .filter({
      has: page
        .getByRole("button", { name: /Lägg .* i varukorgen/ })
        .and(page.locator(":enabled")),
    })
    .first();
  const name = (await product.getByRole("heading").textContent())?.trim() ?? "";
  await product
    .getByRole("button", { name: `Lägg ${name} i varukorgen` })
    .click();
  await page.getByRole("link", { name: /Varukorg/ }).click();

  await expect(
    page.getByRole("heading", { level: 2, name, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Varukorg (1)" }),
  ).toBeVisible();
});

test("en besökare kan öka antalet i varukorgen", async ({ page }) => {
  await page.goto("/produkter");

  const product = page
    .locator(".product-card")
    .filter({
      has: page
        .getByRole("button", { name: /Lägg .* i varukorgen/ })
        .and(page.locator(":enabled")),
    })
    .first();
  const name = (await product.getByRole("heading").textContent())?.trim() ?? "";
  await product
    .getByRole("button", { name: `Lägg ${name} i varukorgen` })
    .click();
  await page.getByRole("link", { name: /Varukorg/ }).click();

  await page.getByRole("button", { name: `Öka antal ${name}` }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Varukorg (2)" }),
  ).toBeVisible();
  await expect(page.locator(".cart-quantity output")).toHaveText("2");
});

test("en besökare kan ta bort en produkt ur varukorgen", async ({ page }) => {
  await page.goto("/produkter");

  const product = page
    .locator(".product-card")
    .filter({
      has: page
        .getByRole("button", { name: /Lägg .* i varukorgen/ })
        .and(page.locator(":enabled")),
    })
    .first();
  const name = (await product.getByRole("heading").textContent())?.trim() ?? "";
  await product
    .getByRole("button", { name: `Lägg ${name} i varukorgen` })
    .click();
  await page.getByRole("link", { name: /Varukorg/ }).click();

  await page.getByRole("button", { name: `Ta bort ${name}` }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Varukorg (0)" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Här var det tomt." }),
  ).toBeVisible();
});
