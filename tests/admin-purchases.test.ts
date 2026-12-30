import { randomUUID } from "node:crypto";
import { algoliasearch } from "algoliasearch";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const purchasesUrl = new URL("/api/admin/purchases", baseUrl);
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });
const tag = `test-admin-purchase-${randomUUID()}`;
const productUrl = new URL(`/produkter/${tag}`, baseUrl);
const soldOut = "Slutknaprad – snart tillbaka!";
const invalidPurchase = "Kontrollera leverantör, smak och antal.";
const testRecipient = "delivered@resend.dev";
const expectResendFailure = process.env.TEST_RESEND_FAILURE === "1";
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
const algoliaWait = 240_000;

let productId = "";
let supplier: { id: string; name: string };
let adminCookie = "";
let customerCookie = "";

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

beforeAll(async () => {
  const configuredRecipient = process.env.SUPPLIER_ORDER_EMAIL?.trim();
  if (configuredRecipient && configuredRecipient !== testRecipient) {
    throw new Error(
      "Run the app and purchase tests with the Resend test recipient.",
    );
  }
  [adminCookie, customerCookie] = await Promise.all([
    signIn("ADMIN"),
    signIn("USER"),
  ]);
  [supplier] = await sql<{ id: string; name: string }[]>`
    select id::text, name from public.suppliers order by id limit 1
  `;
  const [category] = await sql<{ id: string }[]>`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'Testkategori.') returning id::text
  `;
  const [product] = await sql<{ id: string }[]>`
    insert into public.products (
      category_id, slug, name, description, ingredients, taste_profile,
      rating_stars, review_count, image_path, price_ore, stock, cost_ore
    ) values (
      ${category.id}, ${tag}, ${tag}, 'Testbeskrivning.', 'Testingredienser.',
      'Testsmak.', 3, 1, '/products/placeholder.svg', 4900, 0, 2000
    ) returning id::text
  `;
  productId = product.id;
});

afterAll(async () => {
  try {
    if (productId) {
      await sql`delete from public.orders where contact_name = ${tag}`;
      await sql`delete from public.purchases where product_id = ${productId}`;
    }
    await sql`delete from public.products where slug = ${tag}`;
    await sql`delete from public.categories where slug = ${tag}`;
    if (productId) {
      await writeClient.deleteObject({ indexName, objectID: productId });
    }
  } finally {
    await sql.end();
  }
});

function registerPurchase(
  cookie: string,
  changes: { supplierId?: string; productId?: string; quantity?: number } = {},
) {
  return fetch(purchasesUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      supplierId: supplier.id,
      productId,
      quantity: 7,
      ...changes,
    }),
  });
}

async function stockPage() {
  const response = await fetch(new URL("/admin/lager", baseUrl), {
    headers: { Cookie: adminCookie },
  });
  expect(response.status).toBe(200);
  return response.text();
}

function productRows(html: string) {
  return (html.match(/<tr>[\s\S]*?<\/tr>/g) ?? []).filter((row) =>
    row.includes(tag),
  );
}

async function productDetails() {
  const response = await fetch(productUrl);
  expect(response.status).toBe(200);
  const html = await response.text();
  return (
    html.match(/<section class="product-details">[\s\S]*?<\/section>/)?.[0] ??
    ""
  );
}

test("guests, customers and invalid purchases leave stock and history unchanged", async () => {
  expect((await registerPurchase("")).status).toBe(401);
  expect((await registerPurchase(customerCookie)).status).toBe(403);

  for (const changes of [
    { quantity: 0 },
    { supplierId: "9223372036854775807" },
    { productId: "9223372036854775807" },
  ]) {
    const response = await registerPurchase(adminCookie, changes);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: invalidPurchase });
  }

  const [product] =
    await sql`select stock from public.products where id = ${productId}`;
  const purchases =
    await sql`select id from public.purchases where product_id = ${productId}`;
  expect(product.stock).toBe(0);
  expect(purchases).toHaveLength(0);
});

test(
  "an admin restocks a sold-out flavour and saves its purchase price and search stock",
  async () => {
    expect(await productDetails()).toContain(soldOut);
    expect(productRows(await stockPage())).toEqual([
      expect.stringContaining(">Slut<"),
    ]);
    await sql`
      insert into public.purchases (supplier_id, product_id, quantity, unit_cost_ore, created_at)
      select ${supplier.id}, ${productId}, 1, 2000, '2000-01-01'::timestamptz
      from generate_series(1, 10)
    `;

    const response = await registerPurchase(adminCookie);
    expect(response.status).toBe(201);
    const purchase = await response.json();
    expect(purchase).toEqual({
      purchaseId: expect.stringMatching(/^\d+$/),
      stock: 7,
      supplierEmail: expectResendFailure
        ? { status: "failed" }
        : {
            status: "sent",
            recipient: testRecipient,
            supplierName: supplier.name,
          },
    });

    const [saved] = await sql`
    select purchases.quantity, purchases.unit_cost_ore, products.stock
    from public.purchases join public.products on products.id = purchases.product_id
    where purchases.id = ${purchase.purchaseId} and purchases.product_id = ${productId}
      and purchases.supplier_id = ${supplier.id}
  `;
    expect(saved).toEqual({ quantity: 7, unit_cost_ore: 2000, stock: 7 });

    const details = await productDetails();
    expect(details).toContain(">Lägg i varukorg</button>");
    expect(details).not.toContain(soldOut);

    const [order] = await sql<{ id: string }[]>`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, status)
    values (${tag}, ${`${tag}@example.com`}, '070 123 45 67',
      'Testgatan 1', '123 45', 'Teststad', 4900, 'pending') returning id::text
  `;
    await sql`
    insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
    values (${order.id}, ${productId}, ${tag}, 4900, 2000, 2)
  `;
    const html = await stockPage();
    const [stockRow] = productRows(html);
    expect(stockRow).toContain("<td>7</td><td>2</td><td>5</td>");
    const history =
      html.match(
        /<table aria-labelledby="latest-purchases">[\s\S]*?<\/table>/,
      )?.[0] ?? "";
    const purchaseRows = history.match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
    expect(purchaseRows.slice(1)).toHaveLength(10);
    const [, purchaseRow] = purchaseRows;
    expect(purchaseRow).toContain(tag);
    expect(purchaseRow).toContain(supplier.name);
    expect(purchaseRow).toContain("140 kr");

    const record = await vi.waitFor(
      () => searchClient.getObject({ indexName, objectID: productId }),
      { timeout: algoliaWait, interval: 1000 },
    );
    expect(record).toMatchObject({ objectID: productId, name: tag, stock: 7 });
  },
  algoliaWait + 30_000,
);
