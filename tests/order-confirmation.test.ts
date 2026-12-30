import { createHmac, randomUUID } from "node:crypto";
import postgres from "postgres";
import Stripe from "stripe";
import { afterAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const path = "/kassa/bekraftelse";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-confirmation-${randomUUID()}`;

const fixtureEmail = `${tag}@example.com`;

// Signs a directly inserted guest order the way payment start does, so the
// fixture opens as if this test's browser had paid for it.
function guestCookie(orderNumber: string, session: string) {
  const token = createHmac("sha256", process.env.GUEST_ORDER_SECRET ?? "")
    .update(session)
    .digest("hex");
  return `guest_order_${orderNumber}=${token}`;
}

function sessionId() {
  return `cs_test_${randomUUID().replaceAll("-", "")}`;
}

async function createTestOrder(
  status: "paid" | "pending",
  userId: string | null = null,
) {
  const session = sessionId();
  const [row] = await sql`
    insert into public.orders (status, stripe_session_id, user_id, contact_name,
      contact_email, contact_phone, street_address, postal_code, city, shipping_ore)
    values (${status}, ${session}, ${userId}, ${tag}, ${fixtureEmail},
      '070 111 22 33', 'Testgatan 7', '123 45', 'Teststad', 4900)
    returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_name, quantity, unit_price_ore, unit_cost_ore)
    values (${row.id}, 'test-knaster', 2, 5500, 2200)
  `;
  return {
    id: row.id,
    status,
    url: new URL(`${path}?session_id=${session}`, baseUrl),
    guest: { headers: { cookie: guestCookie(row.id, session) } },
  };
}

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_name = ${tag}`;
    await sql`delete from public.products where slug in (${tag}, ${`${tag}-guest`})`;
    await sql`delete from public.categories where slug in (${tag}, ${`${tag}-guest`})`;
    await sql`delete from auth.users where email = ${fixtureEmail}`;
  } finally {
    await sql.end();
  }
});

test("a paid guest confirmation displays the saved order and delivery details", async () => {
  const paid = await createTestOrder("paid");
  const response = await fetch(paid.url, paid.guest);
  expect(response.status).toBe(200);
  const html = (await response.text()).replaceAll("<!-- -->", "");
  for (const detail of [
    `Order ${paid.id}`,
    "test-knaster",
    "2 × 55 kr",
    "<dt>Frakt</dt><dd>49 kr</dd>",
    "159 kr",
    tag,
    fixtureEmail,
    "070 111 22 33",
    "Testgatan 7",
    "123 45",
    "Teststad",
    "Detta är en demobutik med Stripes testläge.",
    "Din beställning är sparad.",
  ]) {
    expect(html.includes(detail), detail).toBe(true);
  }
  const [saved] =
    await sql`select status from public.orders where id = ${paid.id}`;
  expect(saved.status).toBe("paid");
});

test("refreshing a pending order shows the payment notice and leaves it pending", async () => {
  const pending = await createTestOrder("pending");
  for (let visit = 0; visit < 2; visit++) {
    const response = await fetch(pending.url, pending.guest);
    expect(response.status).toBe(200);
    const html = await response.text();
    for (const text of [
      "Det prasslar i kassan…",
      "Stripe knaprar fortfarande på din betalning. Tryck på Uppdatera om en liten stund.",
      "Kollar betalningen…",
      "Detta är en demobutik med Stripes testläge.",
      "Uppdatera",
    ]) {
      expect(html.includes(text), text).toBe(true);
    }
    const [saved] =
      await sql`select status from public.orders where id = ${pending.id}`;
    expect(saved.status).toBe("pending");
  }
});

test("a signed payment changes the confirmation from pending to paid", async () => {
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'Testkategori') returning id::text
  `;
  const [product] = await sql<{ id: string }[]>`
    insert into public.products (category_id, slug, name, description,
      ingredients, taste_profile, rating_stars, review_count, image_path,
      price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'Testprodukt',
      'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg',
      5500, 5, 2200) returning id::text
  `;
  const pending = await createTestOrder("pending");
  await sql`
    update public.order_items set product_id = ${product.id}
    where order_id = ${pending.id}
  `;
  const first = await fetch(pending.url, pending.guest);
  expect(first.status).toBe(200);
  expect(await first.text()).toContain("Kollar betalningen…");

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_unused");
  const payload = JSON.stringify({
    id: `evt_${randomUUID()}`,
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: pending.url.searchParams.get("session_id"),
        object: "checkout.session",
        payment_status: "paid",
        currency: "sek",
        amount_total: 15900,
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  });
  const webhook = await fetch(new URL("/api/webhooks/stripe", baseUrl), {
    method: "POST",
    headers: { "Stripe-Signature": signature },
    body: payload,
  });
  expect(webhook.status).toBe(200);

  const paid = await fetch(pending.url, pending.guest);
  expect(paid.status).toBe(200);
  const html = (await paid.text()).replaceAll("<!-- -->", "");
  expect(html).toContain(`Order ${pending.id}`);
  expect(html).not.toContain("Kollar betalningen…");
  const [saved] =
    await sql`select status from public.orders where id = ${pending.id}`;
  expect(saved.status).toBe("paid");
});

test("a guest order opens only with the access cookie from its payment start", async () => {
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${`${tag}-guest`}, ${`${tag}-guest`}, 'Testkategori') returning id::text
  `;
  const [product] = await sql<{ id: string }[]>`
    insert into public.products (category_id, slug, name, description,
      ingredients, taste_profile, rating_stars, review_count, image_path,
      price_ore, stock, cost_ore)
    values (${category.id}, ${`${tag}-guest`}, ${`${tag}-guest`}, 'Testprodukt',
      'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg',
      5500, 5, 2200) returning id::text
  `;
  const created = await fetch(new URL("/api/orders", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: product.id, quantity: 1 }],
      contact: {
        name: tag,
        email: fixtureEmail,
        phone: "070 111 22 33",
        streetAddress: "Testgatan 7",
        postalCode: "123 45",
        city: "Teststad",
      },
    }),
  });
  expect(created.status).toBe(201);
  const { orderNumber } = await created.json();
  const setCookie = created.headers
    .getSetCookie()
    .find((entry) => entry.startsWith(`guest_order_${orderNumber}=`));
  expect(setCookie).toBeDefined();
  expect(setCookie).toContain("HttpOnly");
  expect(setCookie?.toLowerCase()).toContain("samesite=lax");
  expect(setCookie).toContain("Path=/kassa/bekraftelse");
  expect(setCookie).toContain("Max-Age=604800");

  const [saved] = await sql<{ sessionId: string }[]>`
    select stripe_session_id as "sessionId" from public.orders where id = ${orderNumber}
  `;
  const url = new URL(`${path}?session_id=${saved.sessionId}`, baseUrl);
  const cookie = setCookie?.split(";")[0] ?? "";
  const opened = await fetch(url, { headers: { cookie } });
  expect(opened.status).toBe(200);
  expect(await opened.text()).toContain("Det prasslar i kassan…");

  for (const options of [
    {},
    { headers: { cookie: `guest_order_${orderNumber}=wrong` } },
  ]) {
    const response = await fetch(url, options);
    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain(fixtureEmail);
  }
});

test("an absent, malformed, repeated or unknown session ID returns HTTP 404", async () => {
  for (const query of [
    "",
    "?session_id=invalid",
    "?session_id=abc",
    "?session_id=a&session_id=b",
    `?session_id=${sessionId()}`,
  ]) {
    expect((await fetch(new URL(path + query, baseUrl))).status).toBe(404);
  }
});

test("only the signed-in owner can open an account confirmation, and a guest order opens only with its cookie", async () => {
  const email = process.env.TEST_USER_EMAIL ?? "";
  const login = await fetch(new URL("/api/auth/login", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: process.env.TEST_USER_PASSWORD }),
  });
  expect(login.status).toBe(200);
  const cookie = login.headers
    .getSetCookie()
    .map((entry) => entry.split(";")[0])
    .join("; ");
  const headers = { cookie };
  try {
    const [owner] = await sql`select id from auth.users where email = ${email}`;
    const [other] =
      await sql`insert into auth.users (id, email) values (${randomUUID()}, ${fixtureEmail}) returning id`;
    const own = await createTestOrder("paid", owner.id);
    const another = await createTestOrder("pending", other.id);
    const guest = await createTestOrder("paid");
    const ownResponse = await fetch(own.url, { headers });
    expect(ownResponse.status).toBe(200);
    expect((await ownResponse.text()).includes(tag)).toBe(true);
    const pending = await createTestOrder("pending");
    const signedInWithGuestCookie = {
      headers: { cookie: `${cookie}; ${pending.guest.headers.cookie}` },
    };
    for (const options of [pending.guest, signedInWithGuestCookie]) {
      const response = await fetch(pending.url, options);
      expect(response.status).toBe(200);
      expect((await response.text()).includes("Det prasslar i kassan…")).toBe(
        true,
      );
    }
    for (const response of [
      await fetch(own.url),
      await fetch(another.url),
      await fetch(another.url, { headers }),
      await fetch(guest.url),
      await fetch(guest.url, { headers }),
    ]) {
      expect(response.status).toBe(404);
      expect((await response.text()).includes(tag)).toBe(false);
    }
    for (const fixture of [own, another, guest, pending]) {
      const [saved] =
        await sql`select status from public.orders where id = ${fixture.id}`;
      expect(saved.status).toBe(fixture.status);
    }
  } finally {
    await fetch(new URL("/api/auth/logout", baseUrl), {
      method: "POST",
      headers,
    });
  }
});
