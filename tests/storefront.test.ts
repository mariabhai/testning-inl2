import { expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

test("the cart page shows its loading message while the saved cart is read", async () => {
  const response = await fetch(new URL("/varukorg", baseUrl));

  expect(response.status).toBe(200);
  const page = await response.text();
  const main = page.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
  expect(main).toContain("Ditt snacksförråd");
  expect(main).toContain("Laddar varukorgen…");
});

test("an unknown storefront page returns 404 and guides shoppers to Alla smaker", async () => {
  const response = await fetch(new URL("/test-saknad-sida", baseUrl));

  expect(response.status).toBe(404);

  const page = await response.text();
  const main = page.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0] ?? "";
  expect(page).toContain('aria-label="Huvudnavigation"');
  expect(main).toMatch(/<h1\b[^>]*>Sidan finns inte<\/h1>/);
  expect(main).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla smaker<\/a>/);
});

test("an unknown product returns 404 with its own link to Alla smaker", async () => {
  const response = await fetch(new URL("/produkter/test-saknad-smak", baseUrl));

  expect(response.status).toBe(404);

  const page = await response.text();
  expect(page).toContain("Smaken finns inte");
  // Next can send the product fallback as page data for the browser to render.
  const main = page.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
  if (main) {
    expect(main).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla smaker<\/a>/);
  } else {
    expect(page.replaceAll('\\"', '"')).toContain(
      '{"href":"/produkter","children":"Alla smaker"}',
    );
  }
});

test("the storefront shows the wordmark and all five main navigation links", async () => {
  const response = await fetch(new URL("/", baseUrl));

  expect(response.status).toBe(200);

  const page = await response.text();
  const navigation = page.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0];

  expect(navigation).toBeDefined();
  expect(navigation).toMatch(
    /<button\b(?=[^>]*aria-label="Meny")(?=[^>]*aria-expanded="false")/,
  );
  expect(navigation).toContain('<a class="wordmark" href="/">');
  expect(navigation).toMatch(
    /<a\b[^>]*href="\/produkter"[^>]*>Alla smaker<\/a>/,
  );
  expect(navigation).toMatch(
    /<a\b[^>]*href="\/var-historia"[^>]*>Vår historia<\/a>/,
  );
  expect(navigation).toMatch(
    /<a\b[^>]*href="\/smakguiden"[^>]*>Smakguiden<\/a>/,
  );
  expect(navigation).toMatch(/<a\b[^>]*href="\/konto"[^>]*>Logga in<\/a>/);
  const cartLink = navigation?.match(
    /<a\b[^>]*href="\/varukorg"[^>]*>[\s\S]*?<\/a>/,
  )?.[0];
  expect(cartLink).toContain(">Varukorg</span>");
  expect(cartLink).toContain("Antal i varukorgen:");
  expect(page).toMatch(/<link\b[^>]*rel="icon"[^>]*href="\/icon\.svg[^"]*"/);
});

test("the catalogue marks Alla smaker as the current page", async () => {
  const response = await fetch(new URL("/produkter", baseUrl));
  expect(response.status).toBe(200);

  const page = await response.text();
  const navigation = page.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0];
  expect(navigation).toMatch(
    /<a\b(?=[^>]*href="\/produkter")(?=[^>]*aria-current="page")[^>]*>Alla smaker<\/a>/,
  );
});
