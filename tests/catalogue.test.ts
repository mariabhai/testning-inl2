import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: two categories with one product each, and one empty category.
const id = randomUUID().slice(0, 8);
const first = {
  category: `test-a-${id}`,
  product: `test-forsta-${id}`,
  priceOre: 4950,
};
const second = {
  category: `test-b-${id}`,
  product: `test-andra-${id}`,
  priceOre: 12300,
};
const emptyCategory = `test-tom-${id}`;

beforeAll(async () => {
  for (const slug of [first.category, second.category, emptyCategory]) {
    await sql`
      insert into public.categories (slug, name, description)
      values (${slug}, ${slug}, 'Testkategori.')
    `;
  }

  for (const { category, product, priceOre } of [first, second]) {
    await sql`
      insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
      select id, ${product}, ${product}, 'Testprodukt.', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', ${priceOre}, 2000
      from public.categories
      where slug = ${category}
    `;
  }
});

afterAll(async () => {
  try {
    await sql`delete from public.products where slug in ${sql([first.product, second.product])}`;
    await sql`delete from public.categories where slug in ${sql([first.category, second.category, emptyCategory])}`;
  } finally {
    await sql.end();
  }
});

async function fetchCatalogue(query = "") {
  const response = await fetch(new URL(`/produkter${query}`, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// A filter pill is a link with the class "filter-pill" and the given text.
function filterPill(text: string) {
  return new RegExp(`<a\\b[^>]*class="filter-pill"[^>]*>${text}</a>`);
}

// The number of flavours shown above the cards, e.g. "5 smaker".
function flavourCount(page: string) {
  return page.match(/class="catalogue-summary[^"]*">([^<]*)</)?.[1];
}

// The card for a product: from its name to its price, inside one link.
function productCard(name: string) {
  return new RegExp(
    `<h2>${name}</h2>[^<]*<p[^>]*>[^<]*</p><p[^>]*>([^<]*)</p>`,
  );
}

test("the catalogue offers the five flavour categories and shows product cards", async () => {
  const page = await fetchCatalogue();

  for (const name of [
    "Sött &amp; Salt",
    "Hett",
    "Syrligt",
    "Umami",
    "Vilda Kort",
    "Alla produkter",
  ]) {
    expect(page).toMatch(filterPill(name));
  }
  expect(page).not.toContain("Välj en eller flera kategorier.");

  // The test products come last, so they are shown with their own categories.
  const testPage = await fetchCatalogue(
    `?kategori=${first.category}&kategori=${second.category}`,
  );
  // The count matches the number of product cards on the page.
  const cards = testPage.match(/class="product-card"/g)?.length ?? 0;
  expect(flavourCount(testPage)).toBe(
    `${cards} ${cards === 1 ? "smak" : "smaker"}`,
  );
  expect(testPage.match(productCard(first.product))?.[1]).toBe("49,50 kr");
  expect(testPage.match(productCard(second.product))?.[1]).toBe("123 kr");
  expect(testPage).toContain('src="/products/limelarm.svg"');
});

test("one selected category shows only its products, and Alla produkter clears it", async () => {
  const page = await fetchCatalogue(`?kategori=${first.category}`);

  expect(page).toContain(first.product);
  expect(page).not.toContain(second.product);
  expect(flavourCount(page)).toBe("1 smak");
  expect(page).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla produkter<\/a>/);
});

test("selecting a second category shows products from both", async () => {
  const both = `?kategori=${first.category}&kategori=${second.category}`;
  const firstOnly = await fetchCatalogue(`?kategori=${first.category}`);
  expect(firstOnly).toContain(`href="/produkter${both.replace("&", "&amp;")}"`);

  const page = await fetchCatalogue(both);
  expect(page).toContain(first.product);
  expect(page).toContain(second.product);
  expect(flavourCount(page)).toBe("2 smaker");
});

test("a selection with no matches shows an empty message and Alla produkter", async () => {
  const page = await fetchCatalogue(`?kategori=${emptyCategory}`);

  expect(page).toContain("Inga smaker matchar ditt filter.");
  expect(flavourCount(page)).toBe("0 smaker");
  expect(page).not.toContain(first.product);
  expect(page).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla produkter<\/a>/);
});

test("a link with only an unknown category shows all products", async () => {
  const page = await fetchCatalogue(`?kategori=test-okand-${id}`);

  // No category is selected, so Alla produkter is, and the cards show.
  expect(page).toMatch(/<a\b[^>]*aria-current="true"[^>]*>Alla produkter<\/a>/);
  expect(page.match(/class="product-card"/g)?.length).toBe(8);
  expect(page).not.toContain("Inga smaker matchar ditt filter.");
});
