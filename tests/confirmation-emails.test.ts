import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const resendFailure = process.env.TEST_RESEND_FAILURE === "1";
const tag = `test-confirmation-resend-${randomUUID()}`;
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

function resend(body: unknown, cookie = "") {
  return fetch(new URL("/api/confirmation-emails", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

test("A7: a signed-out visitor cannot resend a confirmation", async () => {
  expect((await resend({ orderNumber: "1" })).status).toBe(401);
});

async function createOrder(
  userId: string | null,
  status: "paid" | "pending",
  sentAt: Date | null = null,
) {
  const [order] = await sql<{ id: string }[]>`
    insert into public.orders (user_id, contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, status, confirmation_email_sent_at)
    values (${userId}, ${tag}, 'delivered@resend.dev', '0700000000',
      'Testgatan 1', '12345', 'Teststad', 4900, ${status}, ${sentAt})
    returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_name, unit_price_ore, unit_cost_ore, quantity)
    values (${order.id}, 'test-Krisp', 3900, 1600, 2)
  `;
  return order.id;
}

async function sentTime(orderNumber: string) {
  const [order] = await sql<{ sentAt: Date | null }[]>`
    select confirmation_email_sent_at as "sentAt" from public.orders
    where id = ${orderNumber}
  `;
  return order.sentAt;
}

describe("A7: signed-in customers", () => {
  let userId: string;
  let cookie = "";
  const otherEmail = `${tag}@example.com`;

  beforeAll(async () => {
    const email = process.env.TEST_USER_EMAIL;
    const password = process.env.TEST_USER_PASSWORD;
    if (!email || !password) throw new Error("Set the test login credentials.");

    const login = await fetch(new URL("/api/auth/login", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    expect(login.status).toBe(200);
    cookie = login.headers
      .getSetCookie()
      .map((header) => header.split(";")[0])
      .join("; ");

    const [user] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${email}
    `;
    userId = user.id;
  });

  afterAll(async () => {
    try {
      await sql`delete from public.orders where contact_name = ${tag}`;
      await sql`delete from auth.users where email = ${otherEmail}`;
    } finally {
      await sql.end();
      if (cookie) {
        await fetch(new URL("/api/auth/logout", baseUrl), {
          method: "POST",
          headers: { Cookie: cookie },
        });
      }
    }
  });

  test(
    resendFailure
      ? "a rejected resend preserves the previous send time"
      : "a customer can resend an older confirmation once a minute",
    async () => {
      const previous = new Date(Date.now() - 120_000);
      const orderNumber = await createOrder(userId, "paid", previous);
      const response = await resend({ orderNumber }, cookie);

      if (resendFailure) {
        expect(response.status).toBe(503);
        expect(await sentTime(orderNumber)).toEqual(previous);
      } else {
        expect(response.status).toBe(200);
        const saved = await sentTime(orderNumber);
        expect(saved).toBeInstanceOf(Date);
        expect(saved?.getTime()).toBeGreaterThan(previous.getTime());
        expect((await resend({ orderNumber }, cookie)).status).toBe(429);
        expect(await sentTime(orderNumber)).toEqual(saved);
      }
    },
  );

  test.skipIf(resendFailure)(
    "concurrent requests can send only one confirmation per order",
    async () => {
      const orderNumber = await createOrder(userId, "paid");
      const responses = await Promise.all([
        resend({ orderNumber }, cookie),
        resend({ orderNumber }, cookie),
      ]);

      expect(responses.map((response) => response.status).sort()).toEqual([
        200, 429,
      ]);
      expect(await sentTime(orderNumber)).toBeInstanceOf(Date);
    },
  );

  test("a recent automatic confirmation also blocks a resend", async () => {
    const previous = new Date();
    const orderNumber = await createOrder(userId, "paid", previous);

    expect((await resend({ orderNumber }, cookie)).status).toBe(429);
    expect(await sentTime(orderNumber)).toEqual(previous);
  });

  test("invalid order numbers return 400", async () => {
    for (const body of [{}, { orderNumber: "9223372036854775808" }]) {
      expect((await resend(body, cookie)).status).toBe(400);
    }
  });

  test("only the owner of a paid order can resend its confirmation", async () => {
    const registration = await fetch(new URL("/api/auth/register", baseUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: new URL(baseUrl).origin,
      },
      body: JSON.stringify({
        email: otherEmail,
        password: `Test-9!${randomUUID()}`,
        firstName: "test-Förnamn",
        lastName: "test-Efternamn",
        phone: "0700000000",
        streetAddress: "Testgatan 1",
        postalCode: "12345",
        city: "Teststad",
      }),
    });
    expect(registration.status).toBe(201);
    const [other] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${otherEmail}
    `;

    const orderNumbers = [
      await createOrder(userId, "pending"),
      await createOrder(null, "paid"),
      await createOrder(other.id, "paid"),
    ];
    for (const orderNumber of orderNumbers) {
      expect((await resend({ orderNumber }, cookie)).status).toBe(404);
      expect(await sentTime(orderNumber)).toBeNull();
    }
    expect(
      (await resend({ orderNumber: "9223372036854775807" }, cookie)).status,
    ).toBe(404);
  });
});
