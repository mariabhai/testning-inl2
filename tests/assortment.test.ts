import { expect, test } from "vitest";

// These tests only read the shop's own flavours. They never write or delete.
const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

// The five real categories: the flavour each held before Stage 2, and the
// new flavours added to it.
const categories = [
  {
    slug: "sott-salt",
    before: "Jordgubbsstök",
    added: ["Lönnsmäll", "Kolabalik"],
  },
  { slug: "hett", before: "Limelarm", added: ["Mangohetta", "Kimchikaos"] },
  {
    slug: "syrligt",
    before: "Dilldans",
    added: ["Rabarberbråk", "Surkålskalas"],
  },
  {
    slug: "umami",
    before: "Tryffeltrubbel",
    added: ["Misomagi", "Svampsvammel"],
  },
  {
    slug: "vilda-kort",
    before: "Kakaokrisp",
    added: ["Lakritschock", "Kaffekrasch", "Sillröra"],
  },
];

async function fetchPage(path: string) {
  const response = await fetch(new URL(path, baseUrl));
  expect(response.status).toBe(200);
  return response.text();
}

// The number of flavours shown above the cards, e.g. "16 smaker".
function flavourCount(page: string) {
  return page.match(/class="catalogue-summary[^"]*">([^<]*)</)?.[1];
}

// The price on a flavour's card: from its name to its price, inside one link.
function cardPrice(page: string, name: string) {
  const card = new RegExp(
    `<h2>${name}</h2>[^<]*<p[^>]*>[^<]*</p><p[^>]*>([^<]*)</p>`,
  );
  return page.match(card)?.[1];
}

// Only the page content, so the navigation's links don't count.
function mainContent(page: string) {
  return page.match(/<main\b[^>]*>[\s\S]*<\/main>/)?.[0] ?? "";
}

test("Alla smaker shows 16 flavours across the five real categories", async () => {
  // Other test files add their own products while the suite runs, so the
  // real flavours are counted with all five real categories selected.
  const query = categories.map((c) => `kategori=${c.slug}`).join("&");
  const page = await fetchPage(`/produkter?${query}`);

  expect(flavourCount(page)).toBe("16 smaker");
});

test("each category shows its three flavours, Vilda Kort four, the new ones at 49 kr", async () => {
  for (const { slug, before, added } of categories) {
    const page = await fetchPage(`/produkter?kategori=${slug}`);
    expect(flavourCount(page)).toBe(`${added.length + 1} smaker`);
    expect(page).toContain(`<h2>${before}</h2>`);

    for (const name of added) {
      expect(cardPrice(page, name)).toBe("49 kr");
    }
  }
});

// Five of the new flavours. Photos in PNG go through Next's image optimiser,
// so the src holds their path URL-encoded.
const productPages = [
  {
    slug: "lonnsmall",
    name: "Lönnsmäll",
    category: "Sött &amp; Salt",
    description:
      "Lönnsirapen kom in med dunder och brak. Flingsaltet höll sig lugnt i bakgrunden.",
    tasteProfile:
      "Karamelliserad lönnsötma först, sedan en ren saltighet som håller emot.",
    ingredients: "Potatis, rapsolja, lönnsirapspulver, farinsocker, flingsalt.",
    rating: "4 av 5 stjärnor",
    reviews: "4,0 (68 krispälskare)",
    image: "url=%2Fproducts%2Fversion-2%2Flonnsmall_v2.png",
  },
  {
    slug: "mangohetta",
    name: "Mangohetta",
    category: "Hett",
    description:
      "Mangon trodde att den skulle på semester. Habaneron hade bokat bastu.",
    tasteProfile:
      "Fruktig mango först, sedan en habanerohetta som växer för varje chips.",
    ingredients:
      "Potatis, rapsolja, mangopulver, habanero, limepulver, havssalt.",
    rating: "4 av 5 stjärnor",
    reviews: "4,0 (73 krispälskare)",
    image: "url=%2Fproducts%2Fversion-2%2Fmangohetta.png",
  },
  {
    slug: "misomagi",
    name: "Misomagi",
    category: "Umami",
    description:
      "Misopastan trollade fram djupet. Sesamen var assistent och tog alla applåder.",
    tasteProfile:
      "Salt och fyllig umami med rostad sesam och en mild jäst sötma.",
    ingredients:
      "Potatis, rapsolja, misopulver, rostad sesam, sojapulver, havssalt.",
    rating: "5 av 5 stjärnor",
    reviews: "5,0 (42 krispälskare)",
    image: "url=%2Fproducts%2Fversion-2%2Fmisomagi.png",
  },
  {
    slug: "kolabalik",
    name: "Kolabalik",
    category: "Sött &amp; Salt",
    description:
      "Smörkolan smet in bakvägen. Flingsaltet ställde till med kalas.",
    tasteProfile:
      "Smörig kola och rostad sötma, avrundat med krispigt flingsalt.",
    ingredients: "Potatis, rapsolja, kolapulver, smörpulver, flingsalt.",
    rating: "5 av 5 stjärnor",
    reviews: "5,0 (91 krispälskare)",
    image: "url=%2Fproducts%2Fversion-2%2Fkolabalik.png",
  },
  {
    slug: "sillrora",
    name: "Sillröra",
    category: "Vilda Kort",
    description:
      "Vår julsmak. Sillen smet ut ur burken och tog med sig gräddfilen och gräslöken.",
    tasteProfile:
      "Söt inlagd sill, syrlig gräddfil och frisk gräslök, som på julbordet.",
    ingredients:
      "Potatis, rapsolja, sillpulver, gräddfilspulver, gräslök, havssalt.",
    rating: "3 av 5 stjärnor",
    reviews: "3,0 (12 krispälskare)",
    image: "url=%2Fproducts%2Fversion-2%2Fsillrora.png",
  },
];

test.each(
  productPages,
)("$name has its own product page with its photo", async (flavour) => {
  const main = mainContent(await fetchPage(`/produkter/${flavour.slug}`));

  expect(main).toMatch(new RegExp(`<h1[^>]*>${flavour.name}</h1>`));
  expect(main).toContain(flavour.category);
  expect(main).toContain('class="product-price">49 kr<');
  expect(main).toContain(flavour.description);
  expect(main).toContain(flavour.ingredients);
  expect(main).toContain(flavour.tasteProfile);
  expect(main).toContain(`aria-label="${flavour.rating}"`);
  expect(main).toContain(flavour.reviews);
  expect(main).toMatch(/<button\b[^>]*>Lägg i varukorg<\/button>/);
  // The bag's own image tag, found by its alt text.
  const img = main.match(
    new RegExp(`<img alt="Påsen ${flavour.name}"[^>]*>`),
  )?.[0];
  expect(img).toContain(flavour.image);
});

// The flavours that showed the placeholder, and Lönnsmäll's updated photo.
const newPhotos = [
  { slug: "lonnsmall", file: "lonnsmall_v2.png" },
  { slug: "kolabalik", file: "kolabalik.png" },
  { slug: "kimchikaos", file: "kimchikaos.png" },
  { slug: "rabarberbrak", file: "rabarberbrak.png" },
  { slug: "surkalskalas", file: "surkalskalas.png" },
  { slug: "svampsvammel", file: "svampsvammel.png" },
  { slug: "lakritschock", file: "lakritschock.png" },
  { slug: "kaffekrasch", file: "kaffekrasch.png" },
  { slug: "sillrora", file: "sillrora.png" },
];

test.each(
  newPhotos,
)("$slug shows its own photo, and the photo is served", async ({
  slug,
  file,
}) => {
  const main = mainContent(await fetchPage(`/produkter/${slug}`));
  expect(main).toContain(`url=%2Fproducts%2Fversion-2%2F${file}`);
  expect(main).not.toContain("placeholder.svg");

  const photo = await fetch(new URL(`/products/version-2/${file}`, baseUrl));
  expect(photo.status).toBe(200);
  expect(photo.headers.get("content-type")).toContain("image/png");
});

// No flavour uses the placeholder now, but it stays for the next new flavour.
test("the shared placeholder is served as an image without text", async () => {
  const response = await fetch(new URL("/products/placeholder.svg", baseUrl));

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("image/svg+xml");
  expect(await response.text()).not.toContain("<text");
});
