import { expect, test } from "@playwright/test";

test("en besökare kan läsa vår historia", async ({ page }) => {
  await page.goto("/var-historia");

  await expect(
    page.getByRole("heading", { name: "Vi tar smak på allvar." }),
  ).toBeVisible();
});
