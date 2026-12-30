import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-checkout-${randomUUID()}`;
const contact = {
  name: tag,
  email: `${tag}@example.com`,
  phone: "070 123 45 67",
  streetAddress: "Testgatan 1",
  postalCode: "123 45",
  city: "Teststad",
};
let productId = "";
const fixtureEmails: string[] = [];

beforeAll(async () => {
  const [category] =
    await sql`insert into public.categories (slug, name, description) values (${tag}, ${tag}, 'test') returning id`;
  const [product] =
    await sql`insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore) values (${category.id}, ${tag}, ${tag}, 'test', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 25, 2000) returning id::text`;
  productId = product.id;
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_name = ${tag}`;
    await sql`delete from public.products where slug = ${tag}`;
    await sql`delete from public.categories where slug = ${tag}`;
    for (const email of fixtureEmails)
      await sql`delete from auth.users where email = ${email}`;
  } finally {
    await sql.end();
  }
});

function session() {
  const cookies = new Map<string, string>();
  return async (path: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    if (cookies.size)
      headers.set(
        "Cookie",
        [...cookies].map(([key, value]) => `${key}=${value}`).join("; "),
      );
    const response = await fetch(new URL(path, baseUrl), { ...init, headers });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";")[0];
      const separator = pair.indexOf("=");
      const name = pair.slice(0, separator);
      const value = pair.slice(separator + 1);
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
    return response;
  };
}

function orderInput() {
  return { items: [{ productId, quantity: 1 }], contact };
}
function json(input: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  };
}

async function designatedSession() {
  const request = session();
  const response = await request(
    "/api/auth/login",
    json({
      email: process.env.TEST_USER_EMAIL,
      password: process.env.TEST_USER_PASSWORD,
    }),
  );
  expect(response.status).toBe(200);
  return request;
}

test("signed-in order ownership and email come from the verified session, not the request", async () => {
  const request = await designatedSession();
  try {
    const response = await request(
      "/api/orders",
      json({ ...orderInput(), userId: randomUUID() }),
    );
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.clientSecret).toMatch(/^cs_test_.*_secret_/);
    const [saved] =
      await sql`select user_id, contact_email from public.orders where id = ${body.orderNumber}`;
    const [user] =
      await sql`select id from auth.users where email = ${process.env.TEST_USER_EMAIL ?? ""}`;
    expect(saved.user_id).toBe(user.id);
    expect(saved.contact_email === process.env.TEST_USER_EMAIL).toBe(true);
  } finally {
    await request("/api/auth/logout", { method: "POST" });
  }
});

test("a guest order using the designated account email stays a guest order", async () => {
  const response = await fetch(
    new URL("/api/orders", baseUrl),
    json({
      ...orderInput(),
      contact: { ...contact, email: process.env.TEST_USER_EMAIL },
    }),
  );
  expect(response.status).toBe(201);
  const body = await response.json();
  const [saved] =
    await sql`select user_id, contact_email from public.orders where id = ${body.orderNumber}`;
  expect(saved.user_id).toBeNull();
  expect(saved.contact_email === process.env.TEST_USER_EMAIL).toBe(true);
});

test("checkout without a profile still displays the verified email and accepts manually entered details", async () => {
  const request = await designatedSession();
  try {
    const response = await request("/kassa");
    expect(response.status).toBe(200);
    const page = await response.text();
    expect(page.includes(process.env.TEST_USER_EMAIL ?? "")).toBe(true);
    const order = await request(
      "/api/orders",
      json({ ...orderInput(), contact: { ...contact, email: undefined } }),
    );
    expect(order.status).toBe(201);
    const { orderNumber } = await order.json();
    const [saved] =
      await sql`select contact_name from public.orders where id = ${orderNumber}`;
    expect(saved.contact_name).toBe(tag);
  } finally {
    await request("/api/auth/logout", { method: "POST" });
  }
});

test("checkout uses only the verified customer's profile and orders keep independent delivery snapshots", async () => {
  const request = session();
  const email = `test-checkout-profile-${randomUUID()}@example.com`;
  fixtureEmails.push(email);
  const profile = {
    firstName: `${tag}-saved`,
    lastName: "Testsson",
    email,
    password: `Test-9!${randomUUID()}`,
    phone: "+46 70 123 45 67",
    streetAddress: "Testgatan 2",
    postalCode: "12345",
    city: "Teststad",
  };
  const registered = await request("/api/auth/register", json(profile));
  expect(registered.status).toBe(201);
  const [user] = await sql`select id from auth.users where email = ${email}`;
  try {
    const [other] =
      await sql`select id from auth.users where email = ${process.env.TEST_USER_EMAIL ?? ""}`;
    const checkout = await request(`/kassa?userId=${other.id}`);
    expect(checkout.status).toBe(200);
    const page = await checkout.text();
    expect(page.includes(profile.firstName)).toBe(true);
    expect(page.includes(profile.streetAddress)).toBe(true);
    expect(page.includes(profile.phone)).toBe(true);
    expect(page.includes(profile.postalCode)).toBe(true);
    expect(page.includes(email)).toBe(true);
    expect(page.includes(process.env.TEST_USER_EMAIL ?? "")).toBe(false);

    const [before] =
      await sql`select * from public.profiles where user_id = ${user.id}`;
    const editedContact = {
      ...contact,
      streetAddress: "Testleverans 8",
      city: "Annan testort",
      email: "test-spoof@example.com",
    };
    const response = await request(
      "/api/orders",
      json({ ...orderInput(), contact: editedContact }),
    );
    expect(response.status).toBe(201);
    const confirmation = await response.json();
    expect(confirmation.clientSecret).toMatch(/^cs_test_.*_secret_/);
    const [after] =
      await sql`select * from public.profiles where user_id = ${user.id}`;
    expect(after).toEqual(before);

    await sql`update public.profiles set street_address = 'Teständring 3', city = 'Ny testort' where user_id = ${user.id}`;
    const [saved] =
      await sql`select user_id, contact_email, contact_name, contact_phone, street_address, postal_code, city from public.orders where id = ${confirmation.orderNumber}`;
    expect(saved).toEqual({
      user_id: user.id,
      contact_email: email,
      contact_name: contact.name,
      contact_phone: contact.phone,
      street_address: "Testleverans 8",
      postal_code: contact.postalCode,
      city: "Annan testort",
    });
  } finally {
    await request("/api/auth/logout", { method: "POST" });
  }
});

test("unavailable order lines are identified and invalid signed-in submissions save nothing", async () => {
  const request = await designatedSession();
  try {
    const before =
      await sql`select id from public.orders where contact_name = ${tag}`;
    const unavailable = await request(
      "/api/orders",
      json({
        ...orderInput(),
        items: [{ productId: "9223372036854775807", quantity: 1 }],
      }),
    );
    expect(unavailable.status).toBe(400);
    expect((await unavailable.json()).unavailableProductIds).toEqual([
      "9223372036854775807",
    ]);
    const invalid = await request(
      "/api/orders",
      json({ ...orderInput(), contact: { ...contact, postalCode: "1234" } }),
    );
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).fieldErrors.postalCode).toBe(
      "Ange ett postnummer med fem siffror.",
    );
    const after =
      await sql`select id from public.orders where contact_name = ${tag}`;
    expect(after).toEqual(before);
  } finally {
    await request("/api/auth/logout", { method: "POST" });
  }
});
