import { expect, test } from "@playwright/test";

test("kassan visar fel när kontaktuppgifterna saknas", async ({ page }) => {
  await page.goto("/produkter");

  const product = page
    .locator(".product-card")
    .filter({
      has: page
        .getByRole("button", { name: /Lägg .* i varukorgen/ })
        .and(page.locator(":enabled")),
    })
    .first();
  await product.getByRole("button", { name: /Lägg .* i varukorgen/ }).click();
  await page.getByRole("link", { name: /Varukorg/ }).click();
  await page.getByRole("link", { name: "Till kassan" }).click();
  await page.getByRole("button", { name: "Till betalning" }).click();

  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Kontrollera de markerade fälten." }),
  ).toHaveText("Kontrollera de markerade fälten.");
  await expect(page.getByLabel("E-postadress")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByText("Ange en giltig e-postadress.")).toBeVisible();
});
