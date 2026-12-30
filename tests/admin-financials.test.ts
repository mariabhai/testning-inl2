import { randomUUID } from "node:crypto";
import { algoliasearch } from "algoliasearch";
import postgres from "postgres";
import Stripe from "stripe";
import { afterAll, expect, test, vi } from "vitest";
import { formatPrice } from "../lib/format-price";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const overviewUrl = new URL("/admin", baseUrl);
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-financials-${randomUUID()}`;
const syncedProductIds: string[] = [];
const labels = [
  "Omsättning",
  "Betalda ordrar",
  "Bruttovinst",
  "Bruttomarginal",
  "Snittordervärde",
];

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_name = ${tag}`;
    await sql`delete from public.products where slug in ${sql([`${tag}-a`, `${tag}-b`])}`;
    await sql`delete from public.categories where slug = ${tag}`;
    if (syncedProductIds.length) {
      const algolia = algoliasearch(
        process.env.ALGOLIA_APP_ID ?? "",
        process.env.ALGOLIA_WRITE_API_KEY ?? "",
      );
      await algolia.deleteObjects({
        indexName: process.env.ALGOLIA_INDEX_NAME ?? "",
        objectIDs: syncedProductIds,
      });
    }
  } finally {
    await sql.end();
  }
});

async function signIn(role: "ADMIN" | "USER") {
  const email = process.env[`TEST_${role}_EMAIL`];
  const password = process.env[`TEST_${role}_PASSWORD`];
  if (!email || !password) {
    throw new Error(`Set TEST_${role}_EMAIL and TEST_${role}_PASSWORD.`);
  }
  const response = await fetch(new URL("/api/auth/login", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  expect(response.status, `Sign in with the test ${role.toLowerCase()}`).toBe(
    200,
  );
  return response.headers
    .getSetCookie()
    .map((header) => header.split(";")[0])
    .join("; ");
}

test("A11: only an admin can see the financial metrics", async () => {
  const signedOut = await fetch(overviewUrl, { redirect: "manual" });
  expect(signedOut.status).toBe(307);
  expect(signedOut.headers.get("location")).toBe("/konto");

  const [adminCookie, customerCookie] = await Promise.all([
    signIn("ADMIN"),
    signIn("USER"),
  ]);
  const [admin, customer] = await Promise.all([
    fetch(overviewUrl, { headers: { Cookie: adminCookie } }),
    fetch(overviewUrl, { headers: { Cookie: customerCookie } }),
  ]);
  expect(admin.status).toBe(200);
  expect(customer.status).toBe(200);
  const [adminPage, customerPage] = await Promise.all([
    admin.text(),
    customer.text(),
  ]);
  expect(customerPage).toContain("<h1>Ingen åtkomst</h1>");
  for (const label of labels) {
    expect(adminPage).toContain(`<dt>${label}</dt>`);
    expect(customerPage).not.toContain(`>${label}<`);
  }
});

test("the overview defaults to all time and switches periods by URL", async () => {
  const Cookie = await signIn("ADMIN");
  const overview = await fetch(overviewUrl, { headers: { Cookie } });
  expect(overview.status).toBe(200);
  const overviewPage = await overview.text();
  const activeLinks = Array.from(
    overviewPage.matchAll(/aria-current="page"[^>]*>([^<]+)<\/a>/g),
    (match) => match[1],
  );
  expect(activeLinks).toContain("Alla tider");
  expect(overviewPage).toContain("<dt>Bruttomarginal</dt>");
  expect(overviewPage).toContain("<dt>Snittordervärde</dt>");
  expect(overviewPage).toContain(">Försäljning och bruttovinst<");

  const current = await fetch(new URL("/admin?period=month", baseUrl), {
    headers: { Cookie },
  });
  expect(current.status).toBe(200);
  const currentPage = await current.text();
  expect(currentPage).toMatch(/aria-current="page"[^>]*>Den här månaden<\/a>/);

  const previous = await fetch(
    new URL("/admin?period=previous-month", baseUrl),
    {
      headers: { Cookie },
    },
  );
  expect(previous.status).toBe(200);
  const previousPage = await previous.text();
  expect(previousPage).toMatch(/aria-current="page"[^>]*>Förra månaden<\/a>/);
  expect(previousPage).toContain(">Mest lönsamma smaker<");
  expect(previousPage).toContain(">Lågt lager just nu<");
  const [calendar] = await sql<{ days: number }[]>`
    select extract(day from date_trunc('month', now() at time zone 'Europe/Stockholm')
      - interval '1 day')::int as days
  `;
  expect(
    previousPage.match(/<time dateTime="\d{4}-\d{2}-\d{2}">/g),
  ).toHaveLength(calendar.days);

  const year = await fetch(new URL("/admin?period=year", baseUrl), {
    headers: { Cookie },
  });
  expect(year.status).toBe(200);
  expect((await year.text()).includes('<th scope="col">Månad</th>')).toBe(true);
});

async function expectTotals(
  cookie: string,
  added: { revenue: number; orders: number; profit: number; sales: number },
  period: "all" | "month" | "previous-month" = "all",
) {
  // Other integration files can create paid orders in the same database.
  await vi.waitFor(
    async () => {
      const url =
        period === "all"
          ? overviewUrl
          : new URL(`/admin?period=${period}`, baseUrl);
      const response = await fetch(url, { headers: { Cookie: cookie } });
      expect(response.status).toBe(200);
      const page = await response.text();
      const [otherOrders] = await sql<
        { revenue: string; orders: string; profit: string; sale: string }[]
      >`
      with paid as (
        select id, shipping_ore from public.orders
        where status = 'paid' and contact_name <> ${tag}
          and (${period} = 'all' or
            to_char(created_at at time zone 'Europe/Stockholm', 'YYYY-MM') =
            to_char((now() at time zone 'Europe/Stockholm') -
              case when ${period} = 'previous-month' then interval '1 month' else interval '0' end,
              'YYYY-MM'))
      ), lines as (
        select coalesce(sum(unit_price_ore::bigint * quantity), 0) as sale,
               coalesce(sum(unit_cost_ore::bigint * quantity), 0) as cost
        from public.order_items where order_id in (select id from paid)
      )
      select (sale + (select coalesce(sum(shipping_ore), 0) from paid))::text as revenue,
             (select count(*) from paid)::text as orders,
             (sale - cost)::text as profit, sale::text
      from lines
    `;

      const revenue = Number(otherOrders.revenue) + added.revenue;
      const orders = Number(otherOrders.orders) + added.orders;
      const profit = Number(otherOrders.profit) + added.profit;
      const sales = Number(otherOrders.sale) + added.sales;
      const margin = ((profit * 100) / sales).toLocaleString("sv-SE", {
        useGrouping: false,
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
      const expected = [
        formatPrice(revenue),
        orders.toLocaleString("sv-SE"),
        formatPrice(profit),
        sales ? `${margin} %` : "–",
        orders ? formatPrice(Math.round(revenue / orders)) : "–",
      ];
      for (const [index, label] of labels.entries()) {
        const value = page.match(
          new RegExp(`<dt>${label}</dt><dd><span[^>]*>([^<]*)</span>`),
        )?.[1];
        expect(value, label).toBe(expected[index]);
      }
    },
    { timeout: 8000, interval: 200 },
  );
}

test("A11: only a paid checkout contributes its saved prices and one shipping charge", async () => {
  const adminCookie = await signIn("ADMIN");
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'Testkategori.') returning id::text
  `;
  const [first, second] = await sql<{ id: string }[]>`
    insert into public.products (category_id, slug, name, description, ingredients,
      taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
    values
      (${category.id}, ${`${tag}-a`}, ${`${tag}-a`}, 'Testbeskrivning.', 'Testingredienser.',
       'Testsmak.', 3, 1, '/products/placeholder.svg', 4901, 10, 2000),
      (${category.id}, ${`${tag}-b`}, ${`${tag}-b`}, 'Testbeskrivning.', 'Testingredienser.',
       'Testsmak.', 3, 1, '/products/placeholder.svg', 3902, 10, 6000)
    returning id::text
  `;

  const [cancelled] = await sql<{ id: string }[]>`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, status)
    values (${tag}, ${`${tag}@example.com`}, '070 123 45 67',
      'Testgatan 1', '123 45', 'Teststad', 4900, 'cancelled') returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
    values (${cancelled.id}, ${first.id}, ${`${tag}-a`}, 4901, 2000, 4)
  `;

  const checkout = await fetch(new URL("/api/orders", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [
        { productId: first.id, quantity: 2, unitCostOre: 1 },
        { productId: second.id, quantity: 3, unitCostOre: 1 },
      ],
      contact: {
        name: tag,
        email: "delivered@resend.dev",
        phone: "070 123 45 67",
        streetAddress: "Testgatan 1",
        postalCode: "123 45",
        city: "Teststad",
      },
    }),
  });
  expect(checkout.status).toBe(201);
  const { orderNumber } = await checkout.json();
  const [order] = await sql<{ status: string; sessionId: string }[]>`
    select status, stripe_session_id as "sessionId" from public.orders
    where id = ${orderNumber} and contact_name = ${tag}
  `;
  expect(order.status).toBe("pending");
  const lines = await sql`
    select product_id::text, unit_cost_ore, quantity from public.order_items
    where order_id = ${orderNumber} order by order_items.product_id
  `;
  expect(lines).toEqual([
    { product_id: first.id, unit_cost_ore: 2000, quantity: 2 },
    { product_id: second.id, unit_cost_ore: 6000, quantity: 3 },
  ]);
  const noContribution = { revenue: 0, orders: 0, profit: 0, sales: 0 };
  await expectTotals(adminCookie, noContribution);

  await sql`update public.products set cost_ore = 100 where id in ${sql([first.id, second.id])}`;
  await sql`
    update public.orders
    set created_at = (date_trunc('month', now() at time zone 'Europe/Stockholm') - interval '30 minutes')
      at time zone 'Europe/Stockholm'
    where id = ${orderNumber} and contact_name = ${tag}
  `;
  const stripe = new Stripe(
    process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder",
  );
  const payload = JSON.stringify({
    id: `evt_${randomUUID()}`,
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: order.sessionId,
        object: "checkout.session",
        client_reference_id: orderNumber,
        payment_status: "paid",
        currency: "sek",
        amount_total: 26408,
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  });
  syncedProductIds.push(first.id, second.id);
  const webhook = await fetch(new URL("/api/webhooks/stripe", baseUrl), {
    method: "POST",
    headers: { "Stripe-Signature": signature },
    body: payload,
  });
  expect(webhook.status).toBe(200);
  expect(await webhook.json()).toEqual({ received: true });

  // 2 × 49,01 kr + 3 × 39,02 kr plus 49 kr shipping, with 220 kr in purchase costs.
  const contribution = {
    revenue: 26408,
    orders: 1,
    profit: -492,
    sales: 21508,
  };
  await expectTotals(adminCookie, contribution);
  await expectTotals(adminCookie, contribution, "previous-month");
  await expectTotals(adminCookie, noContribution, "month");
});
