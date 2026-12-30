import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, expect, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL ?? "", { prepare: false });

// A test-owned category without products, for the empty filter.
const emptyCategory = `test-sidor-${randomUUID().slice(0, 8)}`;

beforeAll(async () => {
  await sql`
    insert into public.categories (slug, name, description)
    values (${emptyCategory}, ${emptyCategory}, 'Testkategori.')
  `;
});

afterAll(async () => {
  try {
    await sql`delete from public.categories where slug = ${emptyCategory}`;
  } finally {
    await sql.end();
  }
});

// Other test files add their own products while the suite runs, so the 16
// real flavours are paged with all five real categories selected.
const realCategories =
  "kategori=sott-salt&kategori=hett&kategori=syrligt&kategori=umami&kategori=vilda-kort";
// The same query as it shows in an href in the HTML.
const realCategoriesHref = realCategories.replaceAll("&", "&amp;");

async function fetchPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// Only the page content, so the navigation's links don't count.
function mainContent(page: string) {
  return page.match(/<main\b[^>]*>[\s\S]*<\/main>/)?.[0] ?? "";
}

// The number of flavours shown above the cards, e.g. "16 smaker".
function flavourCount(page: string) {
  return page.match(/class="catalogue-summary[^"]*">([^<]*)</)?.[1];
}

// The filter pills: Alla produkter and one per category.
function filterLinks(page: string) {
  return (
    page.match(/<nav\b[^>]*class="catalogue-filters"[\s\S]*?<\/nav>/)?.[0] ?? ""
  );
}

// The href of the Tillbaka link, with &amp; turned back into &.
function backHref(page: string) {
  return page
    .match(
      /<a\b[^>]*href="([^"]*)"[^>]*>(?:<span[^>]*>←<\/span> ?)?Tillbaka<\/a>/,
    )?.[1]
    ?.replaceAll("&amp;", "&");
}

function cardCount(page: string) {
  return page.match(/class="product-card"/g)?.length ?? 0;
}

test("the 16 flavours show eight at a time on two pages, and the links keep the filter", async () => {
  const first = mainContent(await fetchPage(`/produkter?${realCategories}`));
  expect(cardCount(first)).toBe(8);
  expect(flavourCount(first)).toBe("16 smaker");
  expect(first).toContain("Sida 1 av 2");
  expect(first).toMatch(/<span\b[^>]*>Föregående<\/span>/);
  expect(first).toContain(`href="/produkter?${realCategoriesHref}&amp;page=2"`);

  const second = mainContent(
    await fetchPage(`/produkter?${realCategories}&page=2`),
  );
  expect(cardCount(second)).toBe(8);
  expect(flavourCount(second)).toBe("16 smaker");
  expect(second).toContain("Sida 2 av 2");
  expect(second).toMatch(/<span\b[^>]*>Nästa<\/span>/);
  // Föregående goes back to page 1, which has no page in its address.
  expect(second).toMatch(
    new RegExp(
      `<a\\b[^>]*href="/produkter\\?${realCategoriesHref}"[^>]*>Föregående</a>`,
    ),
  );
  // The cards carry the page for Tillbaka, but the filter pills don't:
  // changing the filter opens page 1.
  expect(second).toContain(`?${realCategoriesHref}&amp;page=2"`);
  expect(filterLinks(second)).not.toContain("page=");
});

test("Alla smaker without a filter shows eight cards and links to page 2", async () => {
  const page = mainContent(await fetchPage("/produkter"));

  expect(cardCount(page)).toBe(8);
  expect(page).toContain("Sida 1 av ");
  expect(page).toMatch(/<a\b[^>]*href="\/produkter\?page=2"[^>]*>Nästa<\/a>/);
});

test("a page that isn't a whole number from 1, or is past the last page, doesn't exist", async () => {
  // Hett has three flavours, so page 2 is the first one past the end.
  for (const page of ["abc", "0", "1.5", "2", "99"]) {
    const main = mainContent(
      await fetchPage(`/produkter?kategori=hett&page=${page}`),
    );
    expect(main).toContain("Den sidan finns inte.");
    expect(main).toMatch(
      /<a\b[^>]*href="\/produkter\?kategori=hett"[^>]*>Till första sidan<\/a>/,
    );
    expect(cardCount(main)).toBe(0);
    expect(main).not.toContain("Sida ");
  }
});

test("a filter without matches shows the empty message and no page controls", async () => {
  const main = mainContent(
    await fetchPage(`/produkter?kategori=${emptyCategory}`),
  );

  expect(main).toContain("Inga smaker matchar ditt filter.");
  expect(flavourCount(main)).toBe("0 smaker");
  expect(main).not.toContain("Sida ");
});

test("Tillbaka returns to the same page and filter of the catalogue", async () => {
  const filtered = await fetchPage("/produkter/limelarm?kategori=hett&page=2");
  expect(backHref(filtered)).toBe("/produkter?kategori=hett&page=2");

  const unfiltered = await fetchPage("/produkter/limelarm?page=2");
  expect(backHref(unfiltered)).toBe("/produkter?page=2");
});
