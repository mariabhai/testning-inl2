import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-orders-${randomUUID()}`;
const contact = {
  name: tag,
  email: `${tag}@example.com`,
  phone: "070 123 45 67",
  streetAddress: "Krispvägen 12",
  postalCode: "123 45",
  city: "Smakstad",
};
let productId = "";
let secondId = "";

beforeAll(async () => {
  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'test-kategori') returning id::text
  `;
  const products = await sql`
    insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'test-smak', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 34900, 25, 14000),
           (${category.id}, ${`${tag}-extra`}, ${`${tag}-extra`}, 'test-smak', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/dilldans.svg', 100, 25, 0)
    returning id::text
  `;
  productId = products[0].id;
  secondId = products[1].id;
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_email = ${contact.email}`;
    await sql`delete from public.products where slug in (${tag}, ${`${tag}-extra`})`;
    await sql`delete from public.categories where slug = ${tag}`;
  } finally {
    await sql.end();
  }
});

async function submit(items: unknown, details = contact, extra = {}) {
  return fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, contact: details, ...extra }),
  });
}

test("guest order uses current prices and returns an embedded payment secret", async () => {
  const response = await submit(
    [{ productId, quantity: 1, unitPriceOre: 1 }],
    contact,
    {
      shippingOre: 0,
      totalOre: 1,
    },
  );
  expect(response.status).toBe(201);
  const body = await response.json();
  expect(body).toEqual({
    orderNumber: expect.stringMatching(/^\d+$/),
    clientSecret: expect.stringMatching(/^cs_test_.*_secret_/),
  });
  const [order] = await sql`
    select user_id, contact_name, contact_email, contact_phone, street_address,
           postal_code, city, shipping_ore, status, stripe_session_id from public.orders where id = ${body.orderNumber}
  `;
  expect(order).toEqual({
    user_id: null,
    contact_name: contact.name,
    contact_email: contact.email,
    contact_phone: contact.phone,
    street_address: contact.streetAddress,
    postal_code: contact.postalCode,
    city: contact.city,
    shipping_ore: 4900,
    status: "pending",
    stripe_session_id: expect.stringMatching(/^cs_test_/),
  });
  const lines = await sql`
    select product_id::text, product_name, unit_price_ore, quantity
    from public.order_items where order_id = ${body.orderNumber}
  `;
  expect(lines).toEqual([
    {
      product_id: productId,
      product_name: tag,
      unit_price_ore: 34900,
      quantity: 1,
    },
  ]);
});

test("shipping is free at exactly 350 kr and every line is saved", async () => {
  const response = await submit([
    { productId, quantity: 1 },
    { productId: secondId, quantity: 1 },
  ]);
  expect(response.status).toBe(201);
  const body = await response.json();
  expect(body.clientSecret).toMatch(/^cs_test_.*_secret_/);
  const lines =
    await sql`select quantity, unit_price_ore from public.order_items where order_id = ${body.orderNumber}`;
  expect(lines).toHaveLength(2);
  const [saved] =
    await sql`select shipping_ore from public.orders where id = ${body.orderNumber}`;
  expect(saved.shipping_ore).toBe(0);
});

async function savedCounts() {
  const [counts] = await sql`
    select (select count(*)::int from public.orders where contact_email = ${contact.email}) as orders,
           (select count(*)::int from public.order_items i join public.orders o on o.id = i.order_id
            where o.contact_email = ${contact.email}) as items
  `;
  return counts;
}

test("invalid contact and delivery fields give Swedish field errors and save nothing", async () => {
  const before = await savedCounts();
  const response = await submit([{ productId, quantity: 1 }], {
    name: " ",
    email: "invalid",
    phone: "123",
    streetAddress: "",
    postalCode: "1234",
    city: "",
  });
  expect(response.status).toBe(400);
  const body = await response.json();
  expect(body.error).toBe("Kontrollera de markerade fälten.");
  expect(body.fieldErrors).toEqual({
    name: "Ange ditt för- och efternamn.",
    email: "Ange en giltig e-postadress.",
    phone: "Ange ett giltigt svenskt telefonnummer.",
    streetAddress: "Ange din gatuadress.",
    postalCode: "Ange ett postnummer med fem siffror.",
    city: "Ange din ort.",
  });
  expect(await savedCounts()).toEqual(before);
  // Use the test email too, so persisted-row checks cover rejected delivery details.
  const deliveryResponse = await submit([{ productId, quantity: 1 }], {
    ...contact,
    postalCode: "1234",
  });
  expect(deliveryResponse.status).toBe(400);
  expect(await savedCounts()).toEqual(before);
});

test("Swedish mobile and landline formats and both postcode formats are accepted", async () => {
  for (const phone of [
    "070-123 45 67",
    "+46 70 123 45 67",
    "0046 70 123 45 67",
    "08-123 45 67",
    "+46 8 123 45 67",
    "0046 8 123 45 67",
  ]) {
    const response = await submit([{ productId: secondId, quantity: 2 }], {
      ...contact,
      phone,
      postalCode: "12345",
    });
    expect(response.status, phone).toBe(201);
    const body = await response.json();
    const [saved] =
      await sql`select contact_phone, postal_code from public.orders where id = ${body.orderNumber}`;
    expect(saved.contact_phone).toBe(phone);
    expect(saved.postal_code).toBe("12345");
  }
});

test("empty, missing, invalid, unknown and duplicate IDs and invalid quantities save nothing", async () => {
  const before = await savedCounts();
  for (const items of [
    [],
    null,
    [{ quantity: 1 }],
    [{ productId: "abc", quantity: 1 }],
    [{ productId: 1, quantity: 1 }],
    [{ productId: "01", quantity: 1 }],
    [{ productId: "9223372036854775808", quantity: 1 }],
    [
      { productId, quantity: 1 },
      { productId, quantity: 2 },
    ],
    ...[0, -1, 1.5, "1", null].map((quantity) => [{ productId, quantity }]),
  ]) {
    const response = await submit(items);
    expect(response.status, JSON.stringify(items)).toBe(400);
    expect(await savedCounts()).toEqual(before);
  }
  const response = await submit([
    { productId: "9223372036854775807", quantity: 1 },
  ]);
  expect(response.status).toBe(400);
  expect((await response.json()).unavailableProductIds).toEqual([
    "9223372036854775807",
  ]);
  expect(await savedCounts()).toEqual(before);
});

test("quantity above available stock creates no order or items", async () => {
  const before = await savedCounts();
  // Stock is checked before either line is inserted.
  const response = await submit([
    { productId, quantity: 1 },
    { productId: secondId, quantity: 2147483648 },
  ]);
  expect(response.status).toBe(400);
  expect((await response.json()).soldOutProductIds).toEqual([secondId]);
  expect(await savedCounts()).toEqual(before);
});

test("an item write failure rolls back the whole order", async () => {
  const before = await savedCounts();
  await sql`
    alter table public.order_items
    add constraint test_orders_rollback
    check (product_name not like 'test-orders-%-extra') not valid
  `;
  try {
    const response = await submit([
      { productId, quantity: 1 },
      { productId: secondId, quantity: 1 },
    ]);
    expect(response.status).toBe(500);
    expect(await savedCounts()).toEqual(before);
  } finally {
    await sql`alter table public.order_items drop constraint test_orders_rollback`;
  }
});
