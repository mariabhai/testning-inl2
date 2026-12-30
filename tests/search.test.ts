import { expect, test } from "vitest";

// Run `npm run search:index` first. These tests only read the shop's own
// flavours. They never write to the database or to Algolia.
const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

async function fetchPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// The page without the header, so its search field and links don't count.
// Next sends the results last, after </main>, and the browser moves them into
// place, so this reads to the end. Scripts repeat the text and are removed.
function mainContent(page: string) {
  return page
    .slice(page.indexOf("<main"))
    .replace(/<script\b[\s\S]*?<\/script>/g, "");
}

// The names on the product cards, in order.
function cardNames(page: string) {
  const cards = page.matchAll(/class="product-card"[\s\S]*?<h2>([^<]*)<\/h2>/g);
  return [...cards].map((match) => match[1]);
}

test("searching mango shows the heading, the count and Mangohetta at its price", async () => {
  const main = mainContent(await fetchPage("/sok?q=mango"));
  const names = cardNames(main);

  // The term has its own span, which makes it lime green with a shadow.
  expect(main).toMatch(
    /<h1\b[^>]*>Sökresultat för &quot;<span class="search-term">mango<\/span>&quot;<\/h1>/,
  );
  expect(names).toContain("Mangohetta");
  expect(main).toContain(
    `>${names.length} ${names.length === 1 ? "smak" : "smaker"}<`,
  );
  expect(main).toContain("49 kr");
});

test("searching sill finds Sillröra by its name first", async () => {
  expect(cardNames(await fetchPage("/sok?q=sill"))[0]).toBe("Sillröra");
});

test("potatis gives two pages of eight, and the links keep q", async () => {
  const first = mainContent(await fetchPage("/sok?q=potatis"));
  expect(first).toContain(">16 smaker<");
  expect(first).toContain("Sida 1 av 2");
  expect(first).toMatch(/<span\b[^>]*>Föregående<\/span>/);
  expect(first).toMatch(
    /<a\b[^>]*href="\/sok\?q=potatis&amp;page=2"[^>]*>Nästa<\/a>/,
  );

  const second = mainContent(await fetchPage("/sok?q=potatis&page=2"));
  expect(second).toContain("Sida 2 av 2");
  expect(second).toMatch(
    /<a\b[^>]*href="\/sok\?q=potatis&amp;page=1"[^>]*>Föregående<\/a>/,
  );
  expect(second).toMatch(/<span\b[^>]*>Nästa<\/span>/);
  // The card links carry the search, for Tillbaka.
  expect(second).toContain("?fran=sok&amp;q=potatis&amp;page=2");

  // Eight cards on each page, and no flavour on both.
  expect(cardNames(first)).toHaveLength(8);
  expect(cardNames(second)).toHaveLength(8);
  expect(new Set([...cardNames(first), ...cardNames(second)]).size).toBe(16);
});

test("a search without matches shows a message and a link, with no page controls", async () => {
  const main = mainContent(await fetchPage("/sok?q=xyzxyzxyz"));
  expect(main).toContain("Inga smaker matchade &quot;xyzxyzxyz&quot;.");
  expect(main).toMatch(/<a\b[^>]*href="\/produkter"[^>]*>Alla smaker<\/a>/);
  expect(main).not.toContain("Nästa");
  expect(main).not.toContain("Föregående");
});

test("a page past the last one shows Den sidan finns inte.", async () => {
  for (const page of ["3", "99999999999999999999"]) {
    const main = mainContent(await fetchPage(`/sok?q=potatis&page=${page}`));
    expect(main).toContain("Den sidan finns inte.");
    expect(main).toMatch(/<a\b[^>]*href="\/sok\?q=potatis"/);
  }
});

test("a missing or blank q redirects to Alla smaker", async () => {
  for (const path of ["/sok", "/sok?q=", "/sok?q=%20%20"]) {
    const response = await fetch(new URL(path, baseUrl), {
      redirect: "manual",
    });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/produkter");
  }
});

test("a page that isn't a whole number from 1 shows Den sidan finns inte.", async () => {
  for (const page of ["0", "-1", "1.5", "abc"]) {
    const main = mainContent(await fetchPage(`/sok?q=potatis&page=${page}`));
    expect(main).toContain("Den sidan finns inte.");
    expect(main).toMatch(/<a\b[^>]*href="\/sok\?q=potatis"/);
    expect(cardNames(main)).toEqual([]);
  }
});

test("the search field is in the header, takes 50 characters, keeps the term, and is gone in checkout", async () => {
  const searchField = /<input\b[^>]*name="q"[^>]*>/;

  const home = await fetchPage("/");
  expect(home.match(searchField)?.[0]).toMatch(/maxlength="50"/i);
  const results = await fetchPage("/sok?q=mango");
  expect(results.match(searchField)?.[0]).toContain('value="mango"');
  expect(await fetchPage("/kassa")).not.toMatch(searchField);
  // Without an order this address is a 404, but the header is the same.
  const confirmation = await fetch(new URL("/kassa/bekraftelse", baseUrl));
  expect(await confirmation.text()).not.toMatch(searchField);
});

test("Tillbaka on a product opened from search returns to the same results", async () => {
  const product = await fetchPage(
    "/produkter/mangohetta?fran=sok&q=potatis&page=2",
  );
  expect(mainContent(product)).toMatch(
    /<a\b[^>]*href="\/sok\?q=potatis&amp;page=2"[^>]*>.*?Tillbaka/,
  );
});
