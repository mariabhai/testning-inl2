import { expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

test("checkout initially explains the fictional demo and shows its heading", async () => {
  const response = await fetch(new URL("/kassa", baseUrl));
  expect(response.status).toBe(200);
  const page = await response.text();
  expect(page).toMatch(/<h1\b[^>]*>Kassa<\/h1>/);
  expect(page).toContain(
    "Detta är en demobutik med Stripes testläge. Betala med testkortet 4242 4242 4242 4242, valfritt framtida datum och valfri CVC.",
  );
  expect(page).not.toContain("swish.svg");
  expect(page).not.toContain("Sibars AB");
  expect(page).toContain("Använd fiktiva kontakt- och leveransuppgifter.");
});
