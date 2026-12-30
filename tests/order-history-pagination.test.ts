import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const fixtureTag = `test-history-pages-${randomUUID()}`;
const email = `${fixtureTag}@example.com`;
let sql: ReturnType<typeof postgres> | undefined;

afterAll(async () => {
  if (!sql) return;
  try {
    await sql`delete from public.orders where contact_name = ${fixtureTag}`;
    await sql`delete from auth.users where email = ${email}`;
  } finally {
    await sql.end();
  }
});

test("A13: Konto shows five orders at a time with links and page recovery", async () => {
  const { DATABASE_URL } = process.env;
  if (!DATABASE_URL) {
    throw new Error("Set DATABASE_URL before running the order history test.");
  }
  sql = postgres(DATABASE_URL, { prepare: false });

  const registration = await fetch(new URL("/api/auth/register", baseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: new URL(baseUrl).origin,
    },
    body: JSON.stringify({
      email,
      password: `Test-9!${randomUUID()}`,
      firstName: "test-Paginering",
      lastName: "test-Konto",
      phone: "0700000000",
      streetAddress: "Testgatan 1",
      postalCode: "12345",
      city: "Teststad",
    }),
  });
  expect(registration.status).toBe(201);
  const cookie = registration.headers
    .getSetCookie()
    .map((entry) => entry.split(";")[0])
    .join("; ");

  async function accountPage(path: string) {
    const response = await fetch(new URL(path, baseUrl), {
      headers: { cookie },
    });
    expect(response.status).toBe(200);
    return response.text();
  }

  const empty = await accountPage("/konto");
  expect(empty).toContain("Du har inga beställningar än");
  expect(empty).not.toContain('aria-label="Sidor"');

  // Insert out of date order, with two orders tied across the page boundary.
  const orderIds: string[] = [];
  for (const day of [6, 2, 4, 1, 5, 2, 3]) {
    const [{ id }] = await sql<{ id: string }[]>`
      insert into public.orders (user_id, contact_name, contact_email, contact_phone,
        street_address, postal_code, city, shipping_ore, created_at, status)
      select id, ${fixtureTag}, email, '0700000000', 'Testgatan 1', '12345',
        'Teststad', 0, ${`2026-01-0${day}T08:00:00Z`}::timestamptz, 'paid'
      from auth.users where email = ${email}
      returning id::text
    `;
    orderIds.push(id);
    await sql`
      insert into public.order_items (order_id, product_name, unit_price_ore, unit_cost_ore, quantity)
      values (${id}, ${fixtureTag}, 4200, 1700, 1)
    `;
  }

  function visibleOrders(html: string) {
    return Array.from(
      html.matchAll(/<dt>Order<\/dt><dd>(\d+)<\/dd>/g),
      ([, id]) => id,
    );
  }

  const first = await accountPage("/konto");
  const [day6, firstOnDay2, day4, day1, day5, lastOnDay2, day3] = orderIds;
  expect(visibleOrders(first)).toEqual([day6, day5, day4, day3, lastOnDay2]);
  expect(first).toContain(">Sida 1 av 2<");
  expect(first).toMatch(/href="\/konto\?page=2"[^>]*>Nästa<\/a>/);

  const second = await accountPage("/konto?page=2");
  expect(visibleOrders(second)).toEqual([firstOnDay2, day1]);
  expect(second).toContain(">Sida 2 av 2<");
  expect(second).toMatch(/href="\/konto"[^>]*>Föregående<\/a>/);
  expect(second).toContain(">Betald<");
  expect(second).toContain(">Skicka bekräftelsen igen<");

  for (const page of ["1.5", "3"]) {
    const missingPage = await accountPage(`/konto?page=${page}`);
    expect(missingPage).toContain("Den sidan finns inte.");
    expect(missingPage).toMatch(/href="\/konto"[^>]*>Till första sidan<\/a>/);
    expect(visibleOrders(missingPage)).toEqual([]);
  }
});
