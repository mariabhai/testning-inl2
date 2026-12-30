import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: one category with one product.
const id = randomUUID().slice(0, 8);
const category = `test-guide-${id}`;
const product = `test-guidesmak-${id}`;

beforeAll(async () => {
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
});

afterAll(async () => {
  try {
    await sql`delete from public.products where slug = ${product}`;
    await sql`delete from public.categories where slug = ${category}`;
  } finally {
    await sql.end();
  }
});

async function fetchPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

test("Vår historia explains why the shop sells unexpected flavours", async () => {
  const page = await fetchPage("/var-historia");

  expect(page).toMatch(/<h1\b[^>]*>Vi tar smak på allvar\.<\/h1>/);
  expect(page).toContain("chips behöver inte smaka som de alltid har gjort");
  expect(page).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Upptäck alla smaker/);
});

test("Smakguiden links each of the five categories to the filtered catalogue", async () => {
  const page = await fetchPage("/smakguiden");

  for (const [slug, name] of [
    ["sott-salt", "Sött &amp; Salt"],
    ["hett", "Hett"],
    ["syrligt", "Syrligt"],
    ["umami", "Umami"],
    ["vilda-kort", "Vilda Kort"],
  ]) {
    expect(page).toMatch(new RegExp(`<h2\\b[^>]*>${name}</h2>`));
    expect(page).toMatch(
      new RegExp(
        `<a\\b[^>]*href="/produkter\\?kategori=${slug}"[^>]*>Se ${name}`,
      ),
    );
  }
  expect(page).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Se hela katalogen/);
});

test("a category card lists its products and its description", async () => {
  const page = await fetchPage("/smakguiden");

  // The card runs from the category heading to its catalogue link.
  const card = page.match(
    new RegExp(`<h2\\b[^>]*>${category}</h2>[\\s\\S]*?</a>`),
  )?.[0];

  expect(card).toBeDefined();
  expect(card).toContain("Testkategori.");
  expect(card).toContain(product);
  expect(card).toContain(`href="/produkter?kategori=${category}"`);
});

test("Smakguiden has a lime accent in its heading and a short introduction", async () => {
  const page = await fetchPage("/smakguiden");

  // "passar dig" has its own span, which makes it lime green with a shadow.
  // React may put an empty <!-- --> between "Vilket knas" and the space.
  expect(page).toMatch(
    /<h1\b[^>]*>Vilket knas(<!-- -->)? <span class="guide-headline-accent">passar dig<\/span>\?<\/h1>/,
  );
  expect(page).toMatch(
    /<p\b[^>]*class="editorial-hero-tagline"[^>]*>Fem världar\. Massor av krisp\.<\/p>/,
  );
  expect(page).not.toContain("Fem smakvärldar");
  expect(page).not.toContain("Börja där det känns rätt");
});
