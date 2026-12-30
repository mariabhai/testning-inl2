import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: one category with one product, for the product page.
const id = randomUUID().slice(0, 8);
const categorySlug = `test-kategori-${id}`;
const productSlug = `test-produkt-${id}`;

beforeAll(async () => {
  await sql`
    insert into public.categories (slug, name, description)
    values (${categorySlug}, ${`Testkategori ${id}`}, 'Testkategori.')
  `;
  await sql`
    insert into public.products (category_id, slug, name, description, ingredients,
                                 taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
    select id, ${productSlug}, ${`Testprodukt ${id}`}, 'En påhittad smak.', 'Potatis.',
           'Smakar som ett test.', 4, 12, '/products/limelarm.svg', 4950, 2000
    from public.categories
    where slug = ${categorySlug}
  `;
});

afterAll(async () => {
  try {
    await sql`delete from public.products where slug = ${productSlug}`;
    await sql`delete from public.categories where slug = ${categorySlug}`;
  } finally {
    await sql.end();
  }
});

const pages = ["/", `/produkter/${productSlug}`, "/kassa", "/konto"];

test.each(pages)("%s shows the shared footer and its links", async (path) => {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);

  const page = await response.text();
  const footer = page.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];

  expect(footer).toBeDefined();
  expect(footer).toMatch(
    /<a\b(?=[^>]*href="\/")(?=[^>]*aria-label="Knas &amp; Krisp")/,
  );
  expect(footer).toContain("Oväntad smak. Oblygt krisp.");
  expect(footer).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla smaker<\/a>/);
  expect(footer).toMatch(
    /<a\b[^>]*href="\/var-historia"[^>]*>Vår historia<\/a>/,
  );
  expect(footer).toMatch(/<a\b[^>]*href="\/smakguiden"[^>]*>Smakguiden<\/a>/);
  expect(footer).toMatch(/<a\b[^>]*href="\/konto"[^>]*>Logga in<\/a>/);
  expect(footer).toContain("© 2026 Knas &amp; Krisp");
});
