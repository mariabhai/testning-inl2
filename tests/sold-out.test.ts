import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

const soldOutText = "Slutknaprad – snart tillbaka!";
// The grey text beside a disabled button.
const besideButton = ">Slutsåld</span>";

// Test-owned rows: a category with three products. Empty has no stock, held
// has two bags that a pending order holds, and available has bags left even
// though the same order holds two of its three.
const tag = `test-slut-${randomUUID().slice(0, 8)}`;
const email = `${tag}@example.com`;
const empty = `${tag}-tom`;
const held = `${tag}-reserverad`;
const available = `${tag}-finns`;

beforeAll(async () => {
  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${tag}, ${tag}, 'Testkategori.') returning id
  `;
  const [order] = await sql`
    insert into public.orders (contact_name, contact_email, contact_phone,
                               street_address, postal_code, city, shipping_ore, status)
    values (${tag}, ${email}, '070 123 45 67', 'Testgatan 1', '123 45', 'Teststad', 4900, 'pending')
    returning id
  `;
  const products = [
    { slug: empty, stock: 0, heldBags: 0 },
    { slug: held, stock: 2, heldBags: 2 },
    { slug: available, stock: 3, heldBags: 2 },
  ];
  for (const { slug, stock, heldBags } of products) {
    const [product] = await sql`
      insert into public.products (category_id, slug, name, description, ingredients,
                                   taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
      values (${category.id}, ${slug}, ${slug}, 'En påhittad smak.', 'Testingredienser.',
              'Smakar test.', 4, 12, '/products/limelarm.svg', 4900, ${stock}, 2000)
      returning id
    `;
    if (heldBags > 0) {
      await sql`
        insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
        values (${order.id}, ${product.id}, ${slug}, 4900, 2000, ${heldBags})
      `;
    }
  }
});

afterAll(async () => {
  try {
    await sql`delete from public.orders where contact_email = ${email}`;
    await sql`delete from public.products where slug in ${sql([empty, held, available])}`;
    await sql`delete from public.categories where slug = ${tag}`;
  } finally {
    await sql.end();
  }
});

async function getPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// The product's own details, without the related cards below them.
async function getDetails(slug: string) {
  const page = await getPage(`/produkter/${slug}`);
  return (
    page.match(
      /<section\b[^>]*class="product-details"[\s\S]*?<\/section>/,
    )?.[0] ?? ""
  );
}

// The opening tag of a button, where disabled would be.
function addToCartTag(details: string) {
  return details.match(/<button\b[^>]*>(?=Lägg i varukorg<)/)?.[0] ?? "";
}

test("a product page with no stock shows Slutknaprad and disables its add controls", async () => {
  const details = await getDetails(empty);

  expect(details).toContain(soldOutText);
  expect(details).toContain(besideButton);
  expect(addToCartTag(details)).toContain('disabled=""');
  expect(details).toMatch(
    /<button\b[^>]*aria-label="Öka antal"[^>]*disabled=""/,
  );
});

test("a product page whose bags are all held by a pending order is sold out", async () => {
  const details = await getDetails(held);

  expect(details).toContain(soldOutText);
  expect(addToCartTag(details)).toContain('disabled=""');
});

test("a product page with bags left keeps its add controls", async () => {
  const details = await getDetails(available);

  expect(details).not.toContain(soldOutText);
  expect(details).not.toContain(besideButton);
  expect(addToCartTag(details)).not.toBe("");
  expect(addToCartTag(details)).not.toContain("disabled");
});

// One product's card, and the opening tag of its + button.
function getCard(page: string, slug: string) {
  const cards =
    page.match(/<article\b[^>]*class="product-card"[\s\S]*?<\/article>/g) ?? [];
  return cards.find((card) => card.includes(`/produkter/${slug}`)) ?? "";
}

function plusTag(card: string) {
  return card.match(/<button\b[^>]*aria-label="Lägg [^>]*>/)?.[0] ?? "";
}

test("catalogue cards show Slutknaprad and disable + only for sold-out flavours", async () => {
  const page = await getPage(`/produkter?kategori=${tag}`);

  for (const slug of [empty, held]) {
    const card = getCard(page, slug);
    expect(card).toContain(soldOutText);
    expect(card).toContain(besideButton);
    expect(plusTag(card)).toContain('disabled=""');
  }
  const card = getCard(page, available);
  expect(card).not.toContain(soldOutText);
  expect(card).not.toContain(besideButton);
  expect(plusTag(card)).not.toBe("");
  expect(plusTag(card)).not.toContain("disabled");
});

test("related cards show the same sold-out state", async () => {
  // The other two test products share the category, so they come first.
  const page = await getPage(`/produkter/${available}`);

  for (const slug of [empty, held]) {
    const card = getCard(page, slug);
    expect(card).toContain(soldOutText);
    expect(plusTag(card)).toContain('disabled=""');
  }
});

// Last, because it changes the test order that the tests above need.
test("cancelling the pending order makes the flavour available again", async () => {
  await sql`update public.orders set status = 'cancelled' where contact_email = ${email}`;

  const details = await getDetails(held);
  expect(details).not.toContain(soldOutText);
  expect(addToCartTag(details)).not.toBe("");
  expect(addToCartTag(details)).not.toContain("disabled");

  const card = getCard(await getPage(`/produkter?kategori=${tag}`), held);
  expect(card).not.toContain(soldOutText);
  expect(plusTag(card)).not.toBe("");
  expect(plusTag(card)).not.toContain("disabled");
});
