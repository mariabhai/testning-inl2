import { randomUUID } from "node:crypto";
import { algoliasearch } from "algoliasearch";
import postgres from "postgres";
import Stripe from "stripe";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const resendFailure = process.env.TEST_RESEND_FAILURE === "1";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-webhook-${randomUUID()}`;
const email = `${tag}@example.com`;
const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder",
);
const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
let productId = "";

async function createOrder(
  sessionId: string,
  quantity: number,
  recipient = email,
) {
  const [order] = await sql<{ id: string }[]>`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, stripe_session_id)
    values (${tag}, ${recipient}, '070 123 45 67', 'Testgatan 1', '123 45',
      'Teststad', 4900, ${sessionId}) returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_id, product_name,
      unit_price_ore, unit_cost_ore, quantity)
    values (${order.id}, ${productId}, ${tag}, 4900, 2000, ${quantity})
  `;
  return order.id;
}

function signedEvent(
  type: string,
  sessionId: string,
  orderId: string,
  payment: {
    payment_status?: string;
    currency?: string;
    amount_total?: number;
  } = {},
) {
  const body = JSON.stringify({
    id: `evt_${randomUUID()}`,
    object: "event",
    type,
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        client_reference_id: orderId,
        payment_status: "paid",
        currency: "sek",
        amount_total: 14700,
        ...payment,
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload: body,
    secret,
  });
  return new Request(new URL("/api/webhooks/stripe", baseUrl), {
    method: "POST",
    headers: { "Stripe-Signature": signature },
    body,
  });
}

test("an unpaid completed session leaves the order pending", async () => {
  const sessionId = `cs_test_${randomUUID()}`;
  const orderId = await createOrder(sessionId, 2);
  const response = await fetch(
    signedEvent("checkout.session.completed", sessionId, orderId, {
      payment_status: "unpaid",
    }),
  );
  expect(response.status).toBe(200);
  const [order] = await sql`
    select status, confirmation_email_sent_at from public.orders where id = ${orderId}
  `;
  const [product] =
    await sql`select stock from public.products where id = ${productId}`;
  expect(order.status).toBe("pending");
  expect(order.confirmation_email_sent_at).toBeNull();
  expect(product.stock).toBe(5);
});

test("a completed session with a different currency or amount stays pending until expiry", async () => {
  for (const payment of [{ currency: "eur" }, { amount_total: 14699 }]) {
    const sessionId = `cs_test_${randomUUID()}`;
    const orderId = await createOrder(sessionId, 2);
    const [before] =
      await sql`select stock from public.products where id = ${productId}`;
    const response = await fetch(
      signedEvent("checkout.session.completed", sessionId, orderId, payment),
    );
    expect(response.status).toBe(200);
    const [order] = await sql`
      select status, confirmation_email_sent_at from public.orders where id = ${orderId}
    `;
    const [product] =
      await sql`select stock from public.products where id = ${productId}`;
    expect(order.status).toBe("pending");
    expect(order.confirmation_email_sent_at).toBeNull();
    expect(product.stock).toBe(before.stock);

    const expiry = await postEvent(
      "checkout.session.expired",
      sessionId,
      orderId,
    );
    expect(expiry.status).toBe(200);
    const [expired] =
      await sql`select status from public.orders where id = ${orderId}`;
    expect(expired.status).toBe("cancelled");
  }
});

function postEvent(type: string, sessionId: string, orderId: string) {
  return fetch(signedEvent(type, sessionId, orderId));
}

beforeAll(async () => {
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'test') returning id::text
  `;
  const [product] = await sql<{ id: string }[]>`
    insert into public.products (category_id, slug, name, description,
      ingredients, taste_profile, rating_stars, review_count, image_path,
      price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'test', 'Testingredienser.',
      'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 5, 2000)
    returning id::text
  `;
  productId = product.id;
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_name = ${tag}`;
    await sql`delete from public.products where slug = ${tag}`;
    await sql`delete from public.categories where slug = ${tag}`;
    // The paid order also saved the product in Algolia.
    if (
      productId &&
      process.env.ALGOLIA_APP_ID &&
      process.env.ALGOLIA_WRITE_API_KEY
    ) {
      const algolia = algoliasearch(
        process.env.ALGOLIA_APP_ID ?? "",
        process.env.ALGOLIA_WRITE_API_KEY ?? "",
      );
      await algolia.deleteObject({
        indexName: process.env.ALGOLIA_INDEX_NAME ?? "",
        objectID: productId,
      });
    }
  } finally {
    await sql.end();
  }
});

test(
  resendFailure
    ? "a rejected email does not undo payment or stock"
    : "a signed payment lowers stock and records its confirmation once",
  async () => {
    const sessionId = `cs_test_${randomUUID()}`;
    const orderId = await createOrder(sessionId, 2, "delivered@resend.dev");

    const event = signedEvent("checkout.session.completed", sessionId, orderId);
    const replay = event.clone();
    const response = await fetch(event);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ received: true });
    const [order] =
      await sql`select status, confirmation_email_sent_at from public.orders where id = ${orderId}`;
    const [product] =
      await sql`select stock from public.products where id = ${productId}`;
    expect(order.status).toBe("paid");
    expect(product.stock).toBe(3);
    if (resendFailure) {
      expect(order.confirmation_email_sent_at).toBeNull();
    } else {
      expect(order.confirmation_email_sent_at).toBeInstanceOf(Date);
    }

    const repeated = await fetch(replay);
    expect(repeated.status).toBe(200);
    const [after] =
      await sql`select stock from public.products where id = ${productId}`;
    expect(after.stock).toBe(3);
    const [afterOrder] =
      await sql`select confirmation_email_sent_at from public.orders where id = ${orderId}`;
    expect(afterOrder.confirmation_email_sent_at).toEqual(
      order.confirmation_email_sent_at,
    );

    const expiry = await postEvent(
      "checkout.session.expired",
      sessionId,
      orderId,
    );
    expect(expiry.status).toBe(200);
    const [stillPaid] =
      await sql`select status from public.orders where id = ${orderId}`;
    expect(stillPaid.status).toBe("paid");
  },
);

test("an invalid signature cannot change an order", async () => {
  const sessionId = `cs_test_${randomUUID()}`;
  const orderId = await createOrder(sessionId, 1);
  const [before] =
    await sql`select stock from public.products where id = ${productId}`;
  const body = JSON.stringify({
    id: `evt_${randomUUID()}`,
    object: "event",
    type: "checkout.session.completed",
    data: { object: { id: sessionId, object: "checkout.session" } },
  });
  for (const signature of [null, "invalid"]) {
    const response = await fetch(new URL("/api/webhooks/stripe", baseUrl), {
      method: "POST",
      headers: signature ? { "Stripe-Signature": signature } : undefined,
      body,
    });
    expect(response.status).toBe(400);
  }
  const [order] =
    await sql`select status from public.orders where id = ${orderId}`;
  const [product] =
    await sql`select stock from public.products where id = ${productId}`;
  expect(order.status).toBe("pending");
  expect(product.stock).toBe(before.stock);
});

test("an expired session cancels its pending order and releases held bags", async () => {
  const sessionId = `cs_test_${randomUUID()}`;
  const orderId = await createOrder(sessionId, 1);
  const [before] =
    await sql`select stock from public.products where id = ${productId}`;
  const response = await postEvent(
    "checkout.session.expired",
    sessionId,
    orderId,
  );
  expect(response.status).toBe(200);
  const [order] =
    await sql`select status from public.orders where id = ${orderId}`;
  const [product] =
    await sql`select stock from public.products where id = ${productId}`;
  expect(order.status).toBe("cancelled");
  expect(product.stock).toBe(before.stock);
  const [held] = await sql`
    select count(*)::int as count from public.order_items
    join public.orders on orders.id = order_items.order_id
    where order_items.order_id = ${orderId} and orders.status = 'pending'
  `;
  expect(held.count).toBe(0);
});

test("other signed Stripe events do not change orders", async () => {
  const sessionId = `cs_test_${randomUUID()}`;
  const orderId = await createOrder(sessionId, 1);
  const [before] =
    await sql`select stock from public.products where id = ${productId}`;
  const response = await postEvent(
    "checkout.session.async_payment_failed",
    sessionId,
    orderId,
  );
  expect(response.status).toBe(200);
  const [order] =
    await sql`select status from public.orders where id = ${orderId}`;
  const [product] =
    await sql`select stock from public.products where id = ${productId}`;
  expect(order.status).toBe("pending");
  expect(product.stock).toBe(before.stock);
});
