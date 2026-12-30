import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: one category, one product that stays and one that is
// deleted again, so its ID is known to be unavailable.
const id = randomUUID().slice(0, 8);
const categorySlug = `test-kategori-${id}`;
const keptSlug = `test-produkt-${id}`;
const removedSlug = `test-borttagen-${id}`;
let keptId = "";
let removedId = "";

// Test-owned rows for the available bags: a pending order and four products.
// The order holds two bags of the first and the third product, so available
// bags are stock minus held: 2 - 2 = 0, 1 - 0 = 1, 6 - 2 = 4 and 5 - 0 = 5.
const email = `test-varukorg-${id}@example.com`;
const stockProducts = [
  { slug: `test-lager-0-${id}`, stock: 2, heldBags: 2, availableBags: 0 },
  { slug: `test-lager-1-${id}`, stock: 1, heldBags: 0, availableBags: 1 },
  { slug: `test-lager-4-${id}`, stock: 6, heldBags: 2, availableBags: 4 },
  { slug: `test-lager-5-${id}`, stock: 5, heldBags: 0, availableBags: 5 },
];
const stockProductIds: string[] = [];

beforeAll(async () => {
  await sql`
    insert into public.categories (slug, name, description)
    values (${categorySlug}, ${`Testkategori ${id}`}, 'Testkategori.')
  `;
  const rows = await sql<{ id: string; slug: string }[]>`
    insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
    select id, product.slug, product.name, 'En påhittad smak.', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 4950, 2000
    from public.categories,
         (values (${keptSlug}, ${`Testprodukt ${id}`}),
                 (${removedSlug}, ${`Borttagen ${id}`})) as product (slug, name)
    where categories.slug = ${categorySlug}
    returning id::text as id, slug
  `;
  keptId = rows.find((row) => row.slug === keptSlug)?.id ?? "";
  removedId = rows.find((row) => row.slug === removedSlug)?.id ?? "";
  await sql`delete from public.products where slug = ${removedSlug}`;

  const [order] = await sql`
    insert into public.orders (contact_name, contact_email, contact_phone,
                               street_address, postal_code, city, shipping_ore, status)
    values (${`Test ${id}`}, ${email}, '070 123 45 67', 'Testgatan 1', '123 45', 'Teststad', 4900, 'pending')
    returning id
  `;
  for (const { slug, stock, heldBags } of stockProducts) {
    const [product] = await sql`
      insert into public.products (category_id, slug, name, description, ingredients,
                                   taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
      select id, ${slug}, ${slug}, 'En påhittad smak.', 'Testingredienser.',
             'Testsmak.', 3, 1, '/products/limelarm.svg', 4950, ${stock}, 2000
      from public.categories
      where slug = ${categorySlug}
      returning id::text as id
    `;
    stockProductIds.push(product.id);
    if (heldBags > 0) {
      await sql`
        insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
        values (${order.id}, ${product.id}, ${slug}, 4950, 2000, ${heldBags})
      `;
    }
  }
});

afterAll(async () => {
  try {
    // The order goes first, since its items point at the test products.
    await sql`delete from public.orders where contact_email = ${email}`;
    await sql`delete from public.products where slug = ${keptSlug}`;
    await sql`delete from public.products where slug in ${sql(stockProducts.map((product) => product.slug))}`;
    await sql`delete from public.categories where slug = ${categorySlug}`;
  } finally {
    await sql.end();
  }
});

test("GET /api/cart returns current products and the unavailable IDs", async () => {
  const url = new URL("/api/cart", baseUrl);
  url.searchParams.append("productId", keptId);
  url.searchParams.append("productId", removedId);

  const response = await fetch(url);
  expect(response.status).toBe(200);

  const body = await response.json();
  expect(body.products).toEqual([
    expect.objectContaining({
      id: keptId,
      name: `Testprodukt ${id}`,
      priceOre: 4950,
    }),
  ]);
  expect(body.unavailableProductIds).toEqual([removedId]);
});

test("GET /api/cart returns each product's available bags", async () => {
  const url = new URL("/api/cart", baseUrl);
  for (const productId of stockProductIds) {
    url.searchParams.append("productId", productId);
  }
  url.searchParams.append("productId", removedId);

  const response = await fetch(url);
  expect(response.status).toBe(200);

  const body = await response.json();
  expect(body.products).toEqual(
    stockProducts.map((product, index) =>
      expect.objectContaining({
        id: stockProductIds[index],
        availableQuantity: product.availableBags,
      }),
    ),
  );
  expect(body.unavailableProductIds).toEqual([removedId]);
});

test("GET /api/cart returns 400 when a productId isn't a whole number", async () => {
  // One bad ID turns away the whole lookup, even beside a valid one.
  for (const productIds of [["abc"], ["0"], [keptId, "1.5"]]) {
    const url = new URL("/api/cart", baseUrl);
    for (const productId of productIds) {
      url.searchParams.append("productId", productId);
    }

    const response = await fetch(url);
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body).toEqual({ error: expect.any(String) });
  }
});

test("GET /api/cart without IDs returns an empty result", async () => {
  const response = await fetch(new URL("/api/cart", baseUrl));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    products: [],
    unavailableProductIds: [],
  });
});
