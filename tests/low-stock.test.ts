import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

const lowStockText = "Fåtal kvar!";
const soldOutText = "Slutknaprad – snart tillbaka!";

// Test-owned rows: a category with four products that have 0, 1, 4 and 5
// available bags. A pending order holds two bags of each of the last three,
// so their stock is two more than the bags that are left.
const tag = `test-fatal-${randomUUID().slice(0, 8)}`;
const email = `${tag}@example.com`;
const products = [
  { slug: `${tag}-noll`, stock: 0, heldBags: 0 },
  { slug: `${tag}-en`, stock: 3, heldBags: 2 },
  { slug: `${tag}-fyra`, stock: 6, heldBags: 2 },
  { slug: `${tag}-fem`, stock: 7, heldBags: 2 },
];
const [zeroLeft, one, four, five] = products.map((product) => product.slug);

beforeAll(async () => {
  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'Testkategori.') returning id
  `;
  const [order] = await sql`
    insert into public.orders (contact_name, contact_email, contact_phone,
                               street_address, postal_code, city, shipping_ore, status)
    values (${tag}, ${email}, '070 123 45 67', 'Testgatan 1', '123 45', 'Teststad', 4900, 'pending')
    returning id
  `;
  for (const { slug, stock, heldBags } of products) {
    const [product] = await sql`
      insert into public.products (category_id, slug, name, description, ingredients,
                                   taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
      values (${category.id}, ${slug}, ${slug}, 'En påhittad smak.', 'Testingredienser.',
              'Smakar test.', 4, 12, '/products/limelarm.svg', 4900, ${stock}, 2000)
      returning id
    `;
    if (heldBags > 0) {
      await sql`
        insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
        values (${order.id}, ${product.id}, ${slug}, 4900, 2000, ${heldBags})
      `;
    }
  }
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_email = ${email}`;
    await sql`delete from public.products where slug in ${sql([zeroLeft, one, four, five])}`;
    await sql`delete from public.categories where slug = ${tag}`;
  } finally {
    await sql.end();
  }
});

async function getPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// The product's own details, without the related cards below them.
async function getDetails(slug: string) {
  const page = await getPage(`/produkter/${slug}`);
  return (
    page.match(
      /<section\b[^>]*class="product-details"[\s\S]*?<\/section>/,
    )?.[0] ?? ""
  );
}

// One product's card on a page.
function getCard(page: string, slug: string) {
  const cards =
    page.match(/<article\b[^>]*class="product-card"[\s\S]*?<\/article>/g) ?? [];
  return cards.find((card) => card.includes(`/produkter/${slug}`)) ?? "";
}

test("a product page shows Fåtal kvar! at 1 and 4 available bags", async () => {
  for (const slug of [one, four]) {
    const details = await getDetails(slug);
    expect(details).toContain(lowStockText);
    expect(details).not.toContain(soldOutText);
  }
});

test("a product page shows no Fåtal kvar! at 0 or 5 available bags", async () => {
  const soldOutDetails = await getDetails(zeroLeft);
  expect(soldOutDetails).toContain(soldOutText);
  expect(soldOutDetails).not.toContain(lowStockText);

  const plenty = await getDetails(five);
  expect(plenty).not.toBe("");
  expect(plenty).not.toContain(lowStockText);
  expect(plenty).not.toContain(soldOutText);
});

test("catalogue cards show Fåtal kvar! at 1 and 4 available bags only", async () => {
  // Filtered on the test category, so the four test cards are the only ones.
  const page = await getPage(`/produkter?kategori=${tag}`);

  for (const slug of [one, four]) {
    const card = getCard(page, slug);
    expect(card).toContain(lowStockText);
    expect(card).not.toContain(soldOutText);
  }

  const soldOutCard = getCard(page, zeroLeft);
  expect(soldOutCard).toContain(soldOutText);
  expect(soldOutCard).not.toContain(lowStockText);

  const plentyCard = getCard(page, five);
  expect(plentyCard).not.toBe("");
  expect(plentyCard).not.toContain(lowStockText);
});
