import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// Test-owned rows: a category with two products (A and B), and a second
// category with only one product (C), so C has no same-category neighbour.
const id = randomUUID().slice(0, 8);
const pair = { slug: `test-par-${id}`, name: `Testpar ${id}` };
const single = { slug: `test-ensam-${id}`, name: `Testensam ${id}` };
const productA = { slug: `test-a-${id}`, name: `Testsmak A ${id}` };
const productB = { slug: `test-b-${id}`, name: `Testsmak B ${id}` };
const productC = { slug: `test-c-${id}`, name: `Testsmak C ${id}` };

async function insertProduct(
  product: { slug: string; name: string },
  categorySlug: string,
) {
  await sql`
    insert into public.products (category_id, slug, name, description, ingredients,
                                 taste_profile, rating_stars, review_count, image_path, price_ore, cost_ore)
    select id, ${product.slug}, ${product.name}, 'En påhittad smak.', 'Potatis.',
           'Smakar test.', 4, 12, '/products/limelarm.svg', 4900, 2000
    from public.categories
    where slug = ${categorySlug}
  `;
}

beforeAll(async () => {
  await sql`
    insert into public.categories (slug, name, description)
    values (${pair.slug}, ${pair.name}, 'Testkategori.'),
           (${single.slug}, ${single.name}, 'Testkategori.')
  `;
  await insertProduct(productA, pair.slug);
  await insertProduct(productB, pair.slug);
  await insertProduct(productC, single.slug);
});

afterAll(async () => {
  try {
    await sql`
      delete from public.products
      where slug in ${sql([productA.slug, productB.slug, productC.slug])}
    `;
    await sql`
      delete from public.categories
      where slug in ${sql([pair.slug, single.slug])}
    `;
  } finally {
    await sql.end();
  }
});

// Only the page content, so the navigation's links don't count.
function mainContent(page: string) {
  return page.match(/<main\b[^>]*>[\s\S]*<\/main>/)?.[0] ?? "";
}

// The Mer knas åt folket section of a product page.
async function relatedSection(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  const main = mainContent(await response.text());
  return (
    main.match(
      /<section\b[^>]*class="related"[\s\S]*?Mer knas åt folket[\s\S]*?<\/section>/,
    )?.[0] ?? ""
  );
}

// The product slugs the related cards link to, in order.
function relatedSlugs(section: string) {
  return [...section.matchAll(/href="\/produkter\/([^"?]+)/g)].map(
    (match) => match[1],
  );
}

test("Mer knas åt folket shows the same-category product first and leaves out the current one", async () => {
  const section = await relatedSection(`/produkter/${productA.slug}`);
  const slugs = relatedSlugs(section);

  // The shop has more than four other products, so all four spaces fill.
  expect(slugs).toHaveLength(4);
  expect(slugs[0]).toBe(productB.slug);
  expect(slugs).not.toContain(productA.slug);
  expect(new Set(slugs).size).toBe(4);
});

test("without a same-category product, other flavours fill the section", async () => {
  const section = await relatedSection(`/produkter/${productC.slug}`);
  const slugs = relatedSlugs(section);

  // The shop's five flavours plus A and B are more than enough to fill four.
  expect(slugs).toHaveLength(4);
  expect(slugs).not.toContain(productC.slug);
});

test("each related card has a product link and a separate + button", async () => {
  const section = await relatedSection(`/produkter/${productA.slug}`);
  const card =
    section.match(
      /<article\b[^>]*class="product-card"[\s\S]*?<\/article>/,
    )?.[0] ?? "";
  const link =
    card.match(
      new RegExp(`<a\\b[^>]*href="/produkter/${productB.slug}"[\\s\\S]*?</a>`),
    )?.[0] ?? "";

  expect(link).toContain(productB.name);
  expect(link).not.toContain("<button");
  expect(card).toMatch(
    new RegExp(
      `<button\\b[^>]*aria-label="Lägg ${productB.name} i varukorgen"[^>]*><span\\b[^>]*>\\+</span></button>`,
    ),
  );
});

// The href of the Tillbaka link, with &amp; turned back into &.
async function backHref(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  const main = mainContent(await response.text());
  const href =
    main.match(
      /<a\b[^>]*href="([^"]*)"[^>]*>(?:<span[^>]*>←<\/span> ?)?Tillbaka<\/a>/,
    )?.[1] ?? "";
  return href.replaceAll("&amp;", "&");
}

test("Tillbaka falls back to Alla smaker when the product is opened directly", async () => {
  expect(await backHref(`/produkter/${productA.slug}`)).toBe("/produkter");
});

test("Tillbaka returns to the homepage when the product was opened from there", async () => {
  expect(await backHref(`/produkter/${productA.slug}?fran=hem`)).toBe("/");
});

test("Tillbaka returns to the filtered catalogue with its selections intact", async () => {
  expect(
    await backHref(
      `/produkter/${productA.slug}?kategori=${pair.slug}&kategori=${single.slug}`,
    ),
  ).toBe(`/produkter?kategori=${pair.slug}&kategori=${single.slug}`);
});

test("a filtered catalogue's card links carry its selections", async () => {
  const response = await fetch(
    new URL(`/produkter?kategori=${pair.slug}`, baseUrl),
  );
  const main = mainContent(await response.text());

  expect(main).toContain(
    `href="/produkter/${productA.slug}?kategori=${pair.slug}"`,
  );
});

test("the homepage's card links say they were opened from the homepage", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const main = mainContent(await response.text());
  const featured =
    main.match(/<section\b[^>]*id="utvalda"[\s\S]*?<\/section>/)?.[0] ?? "";
  const links = [...featured.matchAll(/href="(\/produkter\/[^"]+)"/g)].map(
    (match) => match[1],
  );

  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    expect(link).toMatch(/\?fran=hem$/);
  }
});

test("related cards pass the way back on to the next product", async () => {
  const section = await relatedSection(
    `/produkter/${productA.slug}?kategori=${pair.slug}`,
  );

  expect(section).toContain(
    `href="/produkter/${productB.slug}?kategori=${pair.slug}"`,
  );
});
