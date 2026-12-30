import { expect, test } from "@playwright/test";

test("sökfältet accepterar text men inte bara mellanslag", async ({ page }) => {
  await page.goto("/var-historia");
  const search = page.getByRole("searchbox", { name: "Sök smaker" });

  await search.fill("   ");
  expect(
    await search.evaluate(
      (input: HTMLInputElement) => input.validity.patternMismatch,
    ),
  ).toBe(true);
  await search.fill("chips");
  expect(
    await search.evaluate((input: HTMLInputElement) => input.validity.valid),
  ).toBe(true);
});
