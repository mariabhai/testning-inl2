import { randomUUID } from "node:crypto";
import { algoliasearch } from "algoliasearch";
import postgres from "postgres";
import Stripe from "stripe";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
const tag = `test-stock-sync-${randomUUID()}`;
const sessionId = `cs_test_${randomUUID()}`;

const appId = process.env.ALGOLIA_APP_ID ?? "";
const indexName = process.env.ALGOLIA_INDEX_NAME ?? "";
const searchClient = algoliasearch(
  appId,
  process.env.ALGOLIA_SEARCH_API_KEY ?? "",
);
const writeClient = algoliasearch(
  appId,
  process.env.ALGOLIA_WRITE_API_KEY ?? "",
);

// Algolia can need a few minutes before a saved record can be read.
const algoliaWait = 240_000;

let productId = "";
let orderId = "";

// The ingredients don't contain "potatis", so the product never shows up in
// the search tests.
beforeAll(async () => {
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'test') returning id::text
  `;
  const [product] = await sql<{ id: string }[]>`
    insert into public.products (category_id, slug, name, description,
      ingredients, taste_profile, rating_stars, review_count, image_path,
      price_ore, stock, cost_ore)
    values (${category.id}, ${tag}, ${tag}, 'Testbeskrivning.',
      'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 4900, 5, 2000)
    returning id::text
  `;
  productId = product.id;
  const [order] = await sql<{ id: string }[]>`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, stripe_session_id)
    values (${tag}, 'delivered@resend.dev', '070 123 45 67', 'Testgatan 1',
      '123 45', 'Teststad', 4900, ${sessionId}) returning id::text
  `;
  orderId = order.id;
  await sql`
    insert into public.order_items (order_id, product_id, product_name,
      unit_price_ore, unit_cost_ore, quantity)
    values (${orderId}, ${productId}, ${tag}, 4900, 2000, 2)
  `;
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_name = ${tag}`;
    await sql`delete from public.products where slug = ${tag}`;
    await sql`delete from public.categories where slug = ${tag}`;
    if (productId) {
      await writeClient.deleteObject({ indexName, objectID: productId });
    }
  } finally {
    await sql.end();
  }
});

async function getStock() {
  const [product] = await sql<{ stock: number }[]>`
    select stock from public.products where id = ${productId}
  `;
  return product.stock;
}

test(
  "a payment saves the lowered stock in Algolia, and a repeated call changes nothing",
  async () => {
    const body = JSON.stringify({
      id: `evt_${randomUUID()}`,
      object: "event",
      type: "checkout.session.completed",
      data: {
        object: {
          id: sessionId,
          object: "checkout.session",
          client_reference_id: orderId,
          payment_status: "paid",
          currency: "sek",
          amount_total: 14700,
        },
      },
    });
    const signature = stripe.webhooks.generateTestHeaderString({
      payload: body,
      secret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
    });
    const postPayment = () =>
      fetch(new URL("/api/webhooks/stripe", baseUrl), {
        method: "POST",
        headers: { "Stripe-Signature": signature },
        body,
      });

    expect((await postPayment()).status).toBe(200);
    expect(await getStock()).toBe(3);

    // getObject throws until the record exists, and waitFor tries again.
    const record = await vi.waitFor(
      () => searchClient.getObject({ indexName, objectID: productId }),
      { timeout: algoliaWait, interval: 1000 },
    );
    const expected = {
      objectID: productId,
      name: tag,
      slug: tag,
      categoryName: tag,
      description: "Testbeskrivning.",
      ingredients: "Testingredienser.",
      tasteProfile: "Testsmak.",
      priceOre: 4900,
      stock: 3,
    };
    expect(record).toEqual(expected);

    // The database shows at once if the stock was lowered twice. Algolia could
    // be a little behind.
    expect((await postPayment()).status).toBe(200);
    expect(await getStock()).toBe(3);
    expect(
      await searchClient.getObject({ indexName, objectID: productId }),
    ).toEqual(expected);
  },
  algoliaWait + 30_000,
);
