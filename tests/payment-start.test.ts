import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-payment-${randomUUID()}`;
const contact = {
  name: tag,
  email: `${tag}@example.com`,
  phone: "070 123 45 67",
  streetAddress: "Testgatan 1",
  postalCode: "123 45",
  city: "Teststad",
};
let productId = "";

beforeAll(async () => {
  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'test') returning id
  `;
  const [product] = await sql`
    insert into public.products (category_id, slug, name, description, ingredients,
      taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'test', 'Testingredienser.',
      'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 3, 2000)
    returning id::text
  `;
  productId = product.id;
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_email = ${contact.email}`;
    await sql`delete from public.products where slug = ${tag}`;
    await sql`delete from public.categories where slug = ${tag}`;
  } finally {
    await sql.end();
  }
});

test("pending orders hold bags and an oversold request creates no order", async () => {
  const [holdingOrder] = await sql`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore)
    values (${tag}, ${contact.email}, ${contact.phone}, ${contact.streetAddress},
      ${contact.postalCode}, ${contact.city}, 4900)
    returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
    values (${holdingOrder.id}, ${productId}, ${tag}, 4900, 2000, 2)
  `;
  const before = await sql`
    select id from public.orders where contact_email = ${contact.email}
  `;
  for (const available of [0, 1, 2]) {
    await sql`update public.products set stock = ${available + 2} where id = ${productId}`;
    const response = await fetch(new URL("/api/orders", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId, quantity: available + 1 }],
        contact,
      }),
    });
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.soldOutProductIds).toEqual([productId]);
    expect(body.availableQuantities).toEqual({ [productId]: available });
  }
  await sql`update public.products set stock = 3 where id = ${productId}`;
  const after = await sql`
    select id from public.orders where contact_email = ${contact.email}
  `;
  expect(after).toEqual(before);
});

test("payment start returns a client secret and keeps the order pending", async () => {
  const response = await fetch(new URL("/api/orders", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId, quantity: 1 }],
      contact,
    }),
  });
  const body = await response.json();
  expect(response.status).toBe(201);
  expect(body.clientSecret).toMatch(/^cs_test_.*_secret_/);
  const [saved] = await sql`
    select status, stripe_session_id from public.orders
    where contact_email = ${contact.email} order by id desc limit 1
  `;
  expect(saved.status).toBe("pending");
  expect(saved.stripe_session_id).toMatch(/^cs_test_/);
});
