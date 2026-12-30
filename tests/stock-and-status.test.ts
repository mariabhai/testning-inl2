import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-status-${randomUUID()}`;
const contact = {
  name: tag,
  email: `${tag}@example.com`,
  phone: "070 123 45 67",
  streetAddress: "Krispvägen 12",
  postalCode: "123 45",
  city: "Smakstad",
};
let productId = "";

beforeAll(async () => {
  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'test-kategori') returning id::text
  `;
  const [product] = await sql`
    insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'test-smak', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 25, 2000)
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

test("a new order is saved as pending with a Stripe session", async () => {
  const response = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ productId, quantity: 1 }], contact }),
  });
  expect(response.status).toBe(201);
  const { orderNumber } = await response.json();

  const [order] = await sql`
    select status, stripe_session_id from public.orders where id = ${orderNumber}
  `;
  expect(order.status).toBe("pending");
  expect(order.stripe_session_id).toMatch(/^cs_test_/);
});
