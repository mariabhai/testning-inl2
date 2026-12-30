import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: one category with one product.
const id = randomUUID().slice(0, 8);
const category = { slug: `test-kategori-${id}`, name: `Testkategori ${id}` };
const product = {
  slug: `test-produkt-${id}`,
  name: `Testprodukt ${id}`,
  description: `En påhittad smak ${id}.`,
  ingredients: `Potatis, rapsolja, testkrydda ${id}.`,
  tasteProfile: `Smakar som ett test ${id}.`,
  ratingStars: 4,
  reviewCount: 12,
};

beforeAll(async () => {
  await sql`
    insert into public.categories (slug, name, description)
    values (${category.slug}, ${category.name}, 'Testkategori.')
  `;
  await sql`
    insert into public.products (category_id, slug, name, description, ingredients,
                                 taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
    select id, ${product.slug}, ${product.name}, ${product.description}, ${product.ingredients},
           ${product.tasteProfile}, ${product.ratingStars}, ${product.reviewCount},
           '/products/limelarm.svg', 4950, 2000
    from public.categories
    where slug = ${category.slug}
  `;
});

afterAll(async () => {
  try {
    await sql`delete from public.products where slug = ${product.slug}`;
    await sql`delete from public.categories where slug = ${category.slug}`;
  } finally {
    await sql.end();
  }
});

// Only the page content, so the navigation's links don't count.
function mainContent(page: string) {
  return page.match(/<main\b[^>]*>[\s\S]*<\/main>/)?.[0] ?? "";
}

test("a product page shows name, image, description, category, price and Lägg i varukorg", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  expect(response.status).toBe(200);

  const main = mainContent(await response.text());
  expect(main).toMatch(new RegExp(`<h1[^>]*>${product.name}</h1>`));
  expect(main).toContain('src="/products/limelarm.svg"');
  expect(main).toContain(product.description);
  expect(main).toContain(category.name);
  expect(main).toContain("49,50 kr");
  expect(main).toMatch(/<button\b[^>]*>Lägg i varukorg<\/button>/);
});

test("a product page shows its ingredients, taste profile, average rating and review count", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  const main = mainContent(await response.text());

  expect(main).toContain("Vad finns i?");
  expect(main).toContain(product.ingredients);
  expect(main).toContain(product.tasteProfile);
  expect(main).toMatch(
    /<span\b[^>]*role="img"[^>]*aria-label="4 av 5 stjärnor"[^>]*>★★★★☆<\/span>/,
  );
  expect(main).toContain("4,0 (12 krispälskare)");
});

test("the catalogue card shows the same rating and review count as the product page", async () => {
  const response = await fetch(
    new URL(`/produkter?kategori=${category.slug}`, baseUrl),
  );
  const main = mainContent(await response.text());
  const card =
    main.match(
      new RegExp(
        `<a\\b[^>]*href="/produkter/${product.slug}[?"][\\s\\S]*?</a>`,
      ),
    )?.[0] ?? "";

  expect(card).toMatch(
    /<span\b[^>]*role="img"[^>]*aria-label="4 av 5 stjärnor"[^>]*>★ \(4\)<\/span>/,
  );
  expect(card).toContain("12 recensioner");
});

test("the catalogue card shows the taste profile instead of the description", async () => {
  const response = await fetch(
    new URL(`/produkter?kategori=${category.slug}`, baseUrl),
  );
  const main = mainContent(await response.text());
  const card =
    main.match(
      new RegExp(
        `<a\\b[^>]*href="/produkter/${product.slug}[?"][\\s\\S]*?</a>`,
      ),
    )?.[0] ?? "";

  expect(card).toContain(product.tasteProfile);
  expect(card).not.toContain(product.description);
});

test("a catalogue card has a separate + button beside the product link", async () => {
  const response = await fetch(
    new URL(`/produkter?kategori=${category.slug}`, baseUrl),
  );
  const main = mainContent(await response.text());
  const card =
    main.match(/<article\b[^>]*class="product-card"[\s\S]*?<\/article>/)?.[0] ??
    "";
  const link =
    card.match(
      new RegExp(
        `<a\\b[^>]*href="/produkter/${product.slug}[?"][\\s\\S]*?</a>`,
      ),
    )?.[0] ?? "";

  // The link still opens the details, and the button sits outside it.
  expect(link).toContain(product.name);
  expect(link).not.toContain("<button");
  expect(card).toMatch(
    new RegExp(
      `<button\\b[^>]*aria-label="Lägg ${product.name} i varukorgen"[^>]*><span\\b[^>]*>\\+</span></button>`,
    ),
  );
});

test("Vad finns i? is open and Frakt & färskhet is closed when the page loads", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  const main = mainContent(await response.text());

  expect(main).toMatch(/<details\b[^>]*\bopen\b[^>]*><summary>Vad finns i\?/);
  expect(main).toMatch(/<details><summary>Frakt &amp; färskhet/);
});

test("Frakt & färskhet shows storage advice and the shipping rule", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  const main = mainContent(await response.text());
  const section =
    main.match(
      /<summary>Frakt &amp; färskhet<\/summary>[\s\S]*?<\/details>/,
    )?.[0] ?? "";

  expect(section).toContain("Förvara påsen torrt och svalt.");
  expect(section).toContain("Frakt 49 kr under 350 kr.");
  expect(section).toContain("Fri frakt från 350 kr.");
});

test("the product page shows the path Butik / category / product", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  const main = mainContent(await response.text());
  const breadcrumb = main.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";

  expect(breadcrumb).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Butik<\/a>/);
  expect(breadcrumb).toMatch(
    new RegExp(
      `<a\\b[^>]*href="/produkter\\?kategori=${category.slug}"[^>]*>${category.name}</a>`,
    ),
  );
  expect(breadcrumb).toMatch(
    new RegExp(`aria-current="page"[^>]*>${product.name}<`),
  );
});

test("the quantity selector starts at 1 with − disabled", async () => {
  const response = await fetch(new URL(`/produkter/${product.slug}`, baseUrl));
  const main = mainContent(await response.text());

  expect(main).toMatch(/<button\b[^>]*aria-label="Minska antal"[^>]*disabled/);
  expect(main).toMatch(/<button\b[^>]*aria-label="Öka antal"/);
  expect(main).toMatch(/<output\b[^>]*>1<\/output>/);
});

test("an unknown product URL returns 404 and shows the not-found message", async () => {
  const response = await fetch(new URL(`/produkter/test-okand-${id}`, baseUrl));
  expect(response.status).toBe(404);

  // Next sends the not-found page as data that the browser renders, not as
  // finished HTML, so the test looks for its text anywhere in the response.
  // The link to Alla smaker is checked by hand in the browser.
  const page = await response.text();
  expect(page).toContain("Smaken finns inte");
});
