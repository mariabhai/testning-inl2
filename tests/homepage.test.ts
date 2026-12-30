import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: two categories with one product each.
const id = randomUUID().slice(0, 8);
const first = {
  category: `test-hem-a-${id}`,
  product: `test-hem-forsta-${id}`,
};
const second = {
  category: `test-hem-b-${id}`,
  product: `test-hem-andra-${id}`,
};

beforeAll(async () => {
  for (const { category, product } of [first, second]) {
    await sql`
      insert into public.categories (slug, name, description)
      values (${category}, ${category}, 'Testkategori.')
    `;
    await sql`
      insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
      select id, ${product}, ${product}, 'Testprodukt.', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 2000
      from public.categories
      where slug = ${category}
    `;
  }
});

afterAll(async () => {
  try {
    await sql`delete from public.products where slug in ${sql([first.product, second.product])}`;
    await sql`delete from public.categories where slug in ${sql([first.category, second.category])}`;
  } finally {
    await sql.end();
  }
});

// The page's own content, without the shared navigation.
function mainContent(page: string) {
  return page.match(/<main\b[^>]*>[\s\S]*<\/main>/)?.[0] ?? "";
}

test("an old filtered homepage link lands on /produkter with every category kept", async () => {
  const query = `?kategori=${first.category}&kategori=${second.category}`;
  const response = await fetch(new URL(`/${query}`, baseUrl), {
    redirect: "manual",
  });

  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe(`/produkter${query}`);

  const catalogue = await fetch(new URL(`/produkter${query}`, baseUrl));
  const main = mainContent(await catalogue.text());
  expect(main).toContain(first.product);
  expect(main).toContain(second.product);
  expect(main).toContain("2 smaker<");
});

test("the homepage shows the hero, the rolling banner and a link to Alla smaker", async () => {
  const response = await fetch(new URL("/", baseUrl));
  expect(response.status).toBe(200);
  const main = mainContent(await response.text());

  expect(main).toContain("hero-img.jpeg");
  expect(main).toMatch(/<h1\b[^>]*>Krispa[\s\S]*utanför[\s\S]*ramarna\.<\/h1>/);
  expect(main).toMatch(/<a\b[^>]*href="#utvalda"[^>]*>Börja krispa/);
  expect(main).toContain("Aldrig tråkigt");
  expect(main).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Se alla smaker/);
  expect(main).toMatch(/<section\b[^>]*id="utvalda"/);
});

test("the homepage features up to four different flavours", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const main = mainContent(await response.text());
  const featured =
    main.match(/<section\b[^>]*id="utvalda"[\s\S]*?<\/section>/)?.[0] ?? "";

  // The test adds two products, so the shop has at least two to draw from.
  const links = [...featured.matchAll(/href="\/produkter\/([^"]+)"/g)].map(
    (match) => match[1],
  );
  expect(links.length).toBeGreaterThanOrEqual(2);
  expect(links.length).toBeLessThanOrEqual(4);
  expect(new Set(links).size).toBe(links.length);
});

test("each featured card has a + button outside its product link", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const main = mainContent(await response.text());
  const featured =
    main.match(/<section\b[^>]*id="utvalda"[\s\S]*?<\/section>/)?.[0] ?? "";
  const cards = [
    ...featured.matchAll(
      /<article\b[^>]*class="product-card"[\s\S]*?<\/article>/g,
    ),
  ].map((match) => match[0]);

  expect(cards.length).toBeGreaterThanOrEqual(2);
  for (const card of cards) {
    const link =
      card.match(/<a\b[^>]*href="\/produkter\/[^"]+"[\s\S]*?<\/a>/)?.[0] ?? "";
    expect(link).not.toBe("");
    expect(link).not.toContain("<button");
    expect(card).toMatch(
      /<button\b[^>]*aria-label="Lägg [^"]+ i varukorgen"[^>]*><span\b[^>]*>\+<\/span><\/button>/,
    );
  }
});
