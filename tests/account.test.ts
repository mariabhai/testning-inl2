import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { afterAll, expect, onTestFinished, test } from "vitest";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const adminPages = [
  ["/admin", "Översikt"],
  ["/admin/ordrar", "Orderingång"],
  ["/admin/lager", "Lager"],
] as const;
const fixtureEmails: string[] = [];
const historyFixtureTag = `test-history-${randomUUID()}`;
const incomingOrdersTag = `test-incoming-${randomUUID()}`;
const pagedOrdersTag = `test-paged-orders-${randomUUID()}`;
let fixtureSql: ReturnType<typeof postgres> | undefined;

afterAll(async () => {
  if (!fixtureSql) return;

  try {
    await fixtureSql`delete from public.orders where contact_name = ${historyFixtureTag}`;
    await fixtureSql`delete from public.orders where contact_name = ${incomingOrdersTag}`;
    await fixtureSql`delete from public.orders where contact_name = ${pagedOrdersTag}`;
    await fixtureSql`delete from public.products where slug = ${historyFixtureTag}`;
    await fixtureSql`delete from public.categories where slug = ${historyFixtureTag}`;
    for (const email of fixtureEmails) {
      await fixtureSql`delete from auth.users where email = ${email}`;
    }
  } finally {
    await fixtureSql.end();
  }
});

test.each(
  adminPages,
)("A8: %s redirects signed-out visitors to Konto", async (path) => {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual" });
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("/konto");
});

test("A8: a customer cannot open any admin page and has no Admin link", async () => {
  const { request } = await signInForAdminPanelTest("USER");

  for (const [path] of adminPages) {
    const response = await request(path, { redirect: "manual" });
    expect(response.status, path).toBe(200);
    const page = await response.text();
    expect(page, path).toContain("<h1>Ingen åtkomst</h1>");
    expect(page, path).not.toContain('aria-label="Adminmeny"');
    for (const [, title] of adminPages) {
      expect(page, path).not.toContain(`>${title}<`);
    }
  }

  const account = await request("/konto");
  expect(account.status).toBe(200);
  const page = await account.text();
  expect(page).toContain(">Orderhistorik</a>");
  expect(page).not.toContain('href="/admin"');
});

test("A8: an admin opens the panel from Konto and has the menu on every page", async () => {
  const { request } = await signInForAdminPanelTest("ADMIN");

  const account = await request("/konto");
  expect(account.status).toBe(200);
  expect(await account.text()).toMatch(
    /<a\b[^>]*href="\/admin"[^>]*>Admin<\/a>/,
  );

  for (const [path, title] of adminPages) {
    const response = await request(path, { redirect: "manual" });
    expect(response.status, path).toBe(200);
    const page = await response.text();
    expect(page, path).toContain(`<h1>${title}</h1>`);

    const menu = page.match(
      /<nav\b[^>]*aria-label="Adminmeny"[^>]*>[\s\S]*?<\/nav>/,
    )?.[0];
    for (const [href, label] of adminPages) {
      expect(menu, path).toMatch(
        new RegExp(`<a\\b[^>]*href="${href}"[^>]*>${label}</a>`),
      );
    }
  }
});

test("A10: incoming orders show saved totals and statuses only to admins", async () => {
  const admin = await signInForAdminPanelTest("ADMIN");
  const customer = await signInForAdminPanelTest("USER");
  onTestFinished(async () => {
    await admin.request("/api/auth/logout", { method: "POST" });
    await customer.request("/api/auth/logout", { method: "POST" });
  });

  const sql = getFixtureSql();
  const [account] = await sql<{ id: string }[]>`
    select id from auth.users where email = ${testCredentials().email}
  `;
  const expectedOrders: {
    id: string;
    email: string;
    orderType: string;
    label: string;
    total: string;
    day: number;
  }[] = [];
  const statuses = [
    { status: "paid", label: "Betald" },
    { status: "pending", label: "Väntar på betalning" },
    { status: "cancelled", label: "Avbruten" },
  ];

  for (const { status, label } of statuses) {
    for (const [userId, orderType, shipping, total] of [
      [null, "Gäst", 4500, "129 kr"],
      [account.id, "Konto", 0, "84 kr"],
    ] as const) {
      // Future dates keep all six fixtures on page 1. Insert newer dates first
      // so sorting by descending ID would fail.
      const day = statuses.length * 2 - expectedOrders.length;
      const email = `${incomingOrdersTag}-${day}@example.com`;
      const [order] = await sql<{ id: string }[]>`
        insert into public.orders (user_id, contact_name, contact_email, contact_phone,
          street_address, postal_code, city, shipping_ore, created_at, status)
        values (${userId}, ${incomingOrdersTag}, ${email}, '0700000000',
          'Testgatan 1', '12345', 'Teststad', ${shipping},
          ${`2090-03-0${day}T08:00:00Z`}, ${status})
        returning id::text
      `;
      await sql`
        insert into public.order_items (order_id, product_name, unit_price_ore, unit_cost_ore, quantity)
        values (${order.id}, 'test-Sparad smak', 3450, 1400, 2),
               (${order.id}, 'test-Utgången smak', 1500, 600, 1)
      `;
      expectedOrders.push({
        id: order.id,
        email,
        orderType,
        label,
        total,
        day,
      });
    }
  }

  const response = await admin.request("/admin/ordrar", { redirect: "manual" });
  expect(response.status).toBe(200);
  const html = await response.text();
  const rows = [...html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)]
    .map(([row]) => row)
    .filter((row) => row.includes(incomingOrdersTag));
  expect(rows).toHaveLength(expectedOrders.length);
  for (const [index, order] of expectedOrders.entries()) {
    for (const value of [
      order.id,
      `${order.day} mars 2090`,
      incomingOrdersTag,
      order.email,
      order.orderType,
      order.label,
      order.total,
    ]) {
      expect(
        rows[index].includes(`>${value}<`),
        `Order row shows ${value}`,
      ).toBe(true);
    }
  }

  const denied = await customer.request("/admin/ordrar", {
    redirect: "manual",
  });
  expect(denied.status).toBe(200);
  const deniedHtml = await denied.text();
  expect(deniedHtml.includes("<h1>Ingen åtkomst</h1>")).toBe(true);
  expect(deniedHtml.includes(incomingOrdersTag)).toBe(false);
});

test("A14: admins can page through incoming orders newest first", async () => {
  const admin = await signInForAdminPanelTest("ADMIN");
  // The two older rows get higher IDs, so sorting by ID alone fails.
  const firstPageNumbers = await insertPagedOrders(20, "2091-03-02T08:00:00Z");
  const secondPageFixtures = await insertPagedOrders(2, "2091-03-01T08:00:00Z");

  const first = await admin.request("/admin/ordrar");
  expect(first.status).toBe(200);
  const firstHtml = await first.text();
  expect(adminOrderNumbers(firstHtml)).toEqual(firstPageNumbers);
  expect(
    Number(firstHtml.match(/<p>Sida 1 av (\d+)<\/p>/)?.[1]),
  ).toBeGreaterThanOrEqual(2);
  expect(firstHtml).toMatch(
    /<a\b[^>]*href="\/admin\/ordrar\?page=2"[^>]*>Nästa<\/a>/,
  );

  const second = await admin.request("/admin/ordrar?page=2");
  expect(second.status).toBe(200);
  const secondHtml = await second.text();
  const secondPageNumbers = adminOrderNumbers(secondHtml);
  expect(secondPageNumbers.slice(0, 2)).toEqual(secondPageFixtures);
  expect(secondPageNumbers.length).toBeLessThanOrEqual(20);
  expect(
    secondPageNumbers.filter((id) => firstPageNumbers.includes(id)),
  ).toEqual([]);
  // Other integration tests can add or remove orders between requests.
  expect(
    Number(secondHtml.match(/<p>Sida 2 av (\d+)<\/p>/)?.[1]),
  ).toBeGreaterThanOrEqual(2);
  expect(secondHtml).toMatch(
    /<a\b[^>]*href="\/admin\/ordrar\?page=1"[^>]*>Föregående<\/a>/,
  );

  for (const page of ["1.5", String(Number.MAX_SAFE_INTEGER)]) {
    const invalid = await admin.request(`/admin/ordrar?page=${page}`);
    expect(invalid.status).toBe(200);
    const html = await invalid.text();
    expect(html).toContain("Den sidan finns inte.");
    expect(html).toMatch(
      /<a\b[^>]*href="\/admin\/ordrar"[^>]*>Till första sidan<\/a>/,
    );
    expect(adminOrderNumbers(html)).toEqual([]);
  }

  const customer = await signInForAdminPanelTest("USER");
  const denied = await customer.request("/admin/ordrar?page=2");
  expect(denied.status).toBe(200);
  const deniedHtml = await denied.text();
  expect(deniedHtml).toContain("<h1>Ingen åtkomst</h1>");
  expect(adminOrderNumbers(deniedHtml)).toEqual([]);
});

async function insertPagedOrders(quantity: number, createdAt: string) {
  const sql = getFixtureSql();
  const rows = await sql<{ id: string }[]>`
    insert into public.orders (contact_name, contact_email, contact_phone,
      street_address, postal_code, city, shipping_ore, created_at)
    select ${pagedOrdersTag}, ${`${pagedOrdersTag}@example.com`}, '0700000000',
      'Testgatan 1', '12345', 'Teststad', 0, ${createdAt}::timestamptz
    from generate_series(1, ${quantity}::integer)
    returning id::text
  `;
  return rows
    .map(({ id }) => id)
    .sort((left, right) => Number(BigInt(right) - BigInt(left)));
}

function adminOrderNumbers(html: string) {
  return [...html.matchAll(/<th scope="row">(\d+)<\/th>/g)].map(([, id]) => id);
}

test("A16: guests see sign-in, registration and the Lönnsmäll campaign on Konto", async () => {
  const response = await fetch(new URL("/konto", baseUrl));
  expect(response.status).toBe(200);
  const page = await response.text();
  expectAccountLinks(page, "Logga in");
  expect(page.includes('href="/konto/skapa-konto"')).toBe(true);
  expect(page).toContain("<h1>Logga in</h1>");
  const campaign = page.match(/<p\b[^>]*>Djärva[\s\S]*?<\/p>/)?.[0] ?? "";
  const slogan = campaign
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  expect(slogan).toBe("Djärva tuggor. Dina regler.");
  expect(page).toMatch(/<img\b[^>]*\bsrc="[^"]*lonnsmall_v2\.png[^"]*"/);
  expect(page.includes("Logga ut")).toBe(false);
  expect(page.includes("Hej, krispälskare!")).toBe(false);
  expect(page).not.toContain("Orderhistorik");
  expect(page).not.toContain("Du har inga beställningar än");
});

test.each([
  ["no request body", undefined],
  ["a non-text email", { email: 123, password: "test-password" }],
  ["a non-text password", { email: "test-request@example.com", password: 123 }],
] as const)("A2: sign-in with %s returns 400 and leaves the guest signed out", async (_, input) => {
  const response = await fetch(new URL("/api/auth/login", baseUrl), {
    method: "POST",
    headers: input && { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  expect(response.status).toBe(400);
  expect(response.headers.getSetCookie()).toHaveLength(0);
});

test("a wrong password returns a Swedish error and leaves the guest signed out", async () => {
  const { email } = testCredentials();
  const response = await fetch(new URL("/api/auth/login", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: randomUUID() }),
  });

  expect(response.status).toBe(401);
  expect(response.headers.getSetCookie().length).toBe(0);
  const result = (await response.json()) as { error: string };
  expect(result.error).toBe("Fel e-postadress eller lösenord.");
});

test("a browser request from a different origin cannot start a session", async () => {
  const response = await fetch(new URL("/api/auth/login", baseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://example.com",
    },
    body: JSON.stringify({
      email: "test-request@example.com",
      password: randomUUID(),
    }),
  });
  expect(response.status).toBe(403);
  expect(response.headers.getSetCookie().length).toBe(0);
});

test("A15–A16: a customer sees their account details and signs out from the panel", async () => {
  const credentials = testCredentials();
  const { request, cookies, signIn } = createSession();

  const login = await signIn(credentials);
  expect(login.status).toBe(200);
  expect(cookies.size > 0).toBe(true);
  const sessionCookieNames = [...cookies.keys()];

  try {
    const account = await request("/konto");
    expect(account.status).toBe(200);
    const page = await account.text();
    const panel = page.match(/<aside\b[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? "";
    expect(panel.includes(credentials.email)).toBe(true);
    expect(panel.includes("Hej, krispälskare!")).toBe(true);
    const historyLink = panel.indexOf(">Orderhistorik</a>");
    expect(historyLink).toBeGreaterThanOrEqual(0);
    expect(panel.indexOf(">Logga ut</button>")).toBeGreaterThan(historyLink);
    expect(page.includes("Djärva")).toBe(false);
    expectAccountLinks(page, "Konto");

    const duplicateLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    expect(duplicateLogin.status).toBe(403);

    // Make the test session due for refresh without waiting for token expiry.
    const cookieName = sessionCookieNames[0].replace(/\.\d+$/, "");
    const encoded = sessionCookieNames
      .map((name) => cookies.get(name))
      .join("");
    const session = JSON.parse(
      Buffer.from(encoded.slice("base64-".length), "base64url").toString(),
    );
    session.expires_at = 1;
    cookies.clear();
    cookies.set(
      cookieName,
      `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`,
    );

    const storefront = await request("/");
    expect(storefront.status).toBe(200);
    expect(
      storefront.headers
        .getSetCookie()
        .some(
          (cookie) =>
            cookie.startsWith(`${cookieName}=`) ||
            cookie.startsWith(`${cookieName}.`),
        ),
    ).toBe(true);
    expectAccountLinks(await storefront.text(), "Konto");
  } finally {
    const logout = await request("/api/auth/logout", { method: "POST" });
    expect(logout.status).toBe(204);
    expect(sessionCookieNames.some((name) => cookies.has(name))).toBe(false);
  }

  const guest = await request("/konto");
  expect(guest.status).toBe(200);
  const page = await guest.text();
  expect(page.includes(credentials.email)).toBe(false);
  expect(page).toContain("<h1>Logga in</h1>");
  expect(page).not.toContain("Orderhistorik");
  expectAccountLinks(page, "Logga in");
});

test.each([
  "070 123 45 67",
  "+46 70 123 45 67",
  "0046 70 123 45 67",
])("registration with %s saves the profile and opens Konto signed in", async (phone) => {
  const profile = { ...registrationDetails(), phone };
  const { request, cookies } = createSession();
  const response = await request("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: new URL(baseUrl).origin,
    },
    body: JSON.stringify(profile),
  });

  expect(response.status, await response.text()).toBe(201);
  expect(cookies.size).toBeGreaterThan(0);
  try {
    const account = await request("/konto");
    expect(account.status).toBe(200);
    const page = await account.text();
    expect(page).toContain(profile.email);
    expect(page).toContain(`Hej, ${profile.firstName}!`);
    expect(page).toContain("Du har inga beställningar än");

    const sql = getFixtureSql();
    const [saved] = await sql`
      select profiles.first_name, profiles.last_name, profiles.phone,
             profiles.street_address, profiles.postal_code, profiles.city
      from public.profiles
      join auth.users on users.id = profiles.user_id
      where users.email = ${profile.email}
    `;
    expect(saved).toEqual({
      first_name: profile.firstName,
      last_name: profile.lastName,
      phone: profile.phone,
      street_address: profile.streetAddress,
      postal_code: profile.postalCode,
      city: profile.city,
    });
  } finally {
    const logout = await request("/api/auth/logout", { method: "POST" });
    expect(logout.status).toBe(204);
  }
});

test("registration rejects a weak password with a Swedish field error", async () => {
  const profile = registrationDetails();
  const { request, cookies } = createSession();
  const response = await request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...profile, password: "a" }),
  });

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    fieldErrors: { password: "Lösenordet uppfyller inte säkerhetskraven." },
  });
  expect(cookies.size).toBe(0);
});

test("registration rejects invalid contact and delivery fields before creating an account", async () => {
  const profile = registrationDetails();
  const { request, cookies } = createSession();
  const response = await request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...profile,
      firstName: " ",
      phone: "123",
      postalCode: "1234",
    }),
  });

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    fieldErrors: {
      firstName: "Ange ditt förnamn.",
      phone: "Ange ett giltigt svenskt telefonnummer.",
      postalCode: "Ange ett postnummer med fem siffror.",
    },
  });
  expect(cookies.size).toBe(0);
  const sql = getFixtureSql();
  const users =
    await sql`select id from auth.users where email = ${profile.email}`;
  expect(users).toHaveLength(0);
});

test("each customer sees their own first name even when another profile ID is supplied", async () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "Set the database and Supabase Auth configuration before running the account tests.",
    );
  }

  const sql = getFixtureSql();
  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function createProfile() {
    const id = randomUUID();
    const email = `test-${id}@example.com`;
    const password = `Test-9!${id}`;
    const firstName = `test-${id.slice(0, 8)}`;
    fixtureEmails.push(email);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user)
      throw new Error("Could not create an account test fixture.");

    await sql`
      insert into public.profiles (user_id, first_name, last_name, phone, street_address, postal_code, city)
      values (${data.user.id}, ${firstName}, 'test-Efternamn', '0700000000', 'Testgatan 1', '12345', 'Teststad')
    `;
    return { userId: data.user.id, email, password, firstName };
  }

  const alice = await createProfile();
  const bob = await createProfile();
  for (const [owner, other] of [
    [alice, bob],
    [bob, alice],
  ]) {
    const { request } = createSession();
    const login = await request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: owner.email, password: owner.password }),
    });
    expect(login.status).toBe(200);

    try {
      const response = await request(`/konto?userId=${other.userId}`);
      expect(response.status).toBe(200);
      const page = await response.text();
      expect(page.includes(`Hej, ${owner.firstName}!`)).toBe(true);
      expect(page.includes(other.firstName)).toBe(false);
      expect(page.includes(other.email)).toBe(false);
    } finally {
      const logout = await request("/api/auth/logout", { method: "POST" });
      expect(logout.status).toBe(204);
    }
  }
});

test("A5: Konto shows only the signed-in customer's orders with payment status, newest first", async () => {
  const owner = registrationDetails();
  const other = registrationDetails();
  const sql = getFixtureSql();
  const ownerSession = createSession();
  const otherSession = createSession();
  const ownerRegistration = await ownerSession.request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(owner),
  });
  expect(ownerRegistration.status).toBe(201);
  onTestFinished(async () => {
    const logout = await ownerSession.request("/api/auth/logout", {
      method: "POST",
    });
    expect(logout.status).toBe(204);
  });
  const registration = await otherSession.request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(other),
  });
  expect(registration.status).toBe(201);

  const [category] = await sql`
    insert into public.categories (slug, name, description)
    values (${historyFixtureTag}, ${historyFixtureTag}, 'test-orderhistorik') returning id
  `;
  const [product] = await sql`
    insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
    values (${category.id}, ${historyFixtureTag}, ${historyFixtureTag}, 'test-smak', 'Testingredienser.', 'Testsmak.', 3, 1, '/products/limelarm.svg', 34900, 25, 14000)
    returning id::text
  `;
  const guestOrder = await fetch(new URL("/api/orders", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: product.id, quantity: 1 }],
      contact: {
        name: historyFixtureTag,
        email: owner.email,
        phone: other.phone,
        streetAddress: other.streetAddress,
        postalCode: other.postalCode,
        city: other.city,
      },
    }),
  });
  expect(guestOrder.status).toBe(201);
  const { orderNumber: guestOrderNumber } = await guestOrder.json();

  const [pendingOrder, paidOrder, cancelledOrder, privateOrder] = await sql`
    insert into public.orders (user_id, contact_name, contact_email, contact_phone, street_address, postal_code, city, shipping_ore, created_at, status)
    select id, ${historyFixtureTag}, email, '0700000000', 'Testgatan 1', '12345', 'Teststad', fixture.shipping, fixture.ordered_at, fixture.status
    from (values
      (${owner.email}::text, 4500, '2026-03-11T23:30:00Z'::timestamptz, 'pending', 1),
      (${owner.email}::text, 0, '2026-02-03T08:00:00Z'::timestamptz, 'paid', 2),
      (${owner.email}::text, 0, '2026-04-04T08:00:00Z'::timestamptz, 'cancelled', 3),
      (${other.email}::text, 0, '2026-04-04T08:00:00Z'::timestamptz, 'paid', 4)
    ) as fixture(email, shipping, ordered_at, status, position)
    join auth.users using (email)
    order by fixture.position
    returning id::text
  `;
  await sql`
    insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
    values (${pendingOrder.id}, ${product.id}, 'test-Sparad smak', 3450, 1400, 2),
           (${pendingOrder.id}, null, 'test-Extra smak', 1500, 600, 1),
           (${paidOrder.id}, null, 'test-Utgången smak', 4200, 1700, 1),
           (${cancelledOrder.id}, null, 'test-Avbruten beställning', 4200, 1700, 1),
           (${privateOrder.id}, null, 'test-Annan kunds smak', 7500, 3000, 1)
  `;

  const account = await ownerSession.request("/konto");
  expect(account.status).toBe(200);
  const page = await account.text();
  expect(page.includes(owner.email)).toBe(true);
  let previousPosition = -1;
  for (const [order, label] of [
    [cancelledOrder, "Avbruten"],
    [pendingOrder, "Väntar på betalning"],
    [paidOrder, "Betald"],
  ] as const) {
    const position = page.indexOf(`>${order.id}<`);
    expect(position, `Order ${order.id} appears in date order`).toBeGreaterThan(
      previousPosition,
    );
    const details = page.slice(position, page.indexOf("</dl>", position));
    expect(details.includes(`>${label}<`), label).toBe(true);
    previousPosition = position;
  }
  for (const text of [
    "12 mars 2026",
    "3 februari 2026",
    "test-Sparad smak · 2 st",
    "test-Extra smak · 1 st",
    "test-Utgången smak",
    "129 kr",
    "42 kr",
  ]) {
    expect(page.includes(text), text).toBe(true);
  }
  expect(page.includes("Du har inga beställningar än")).toBe(false);
  expect(guestOrderNumber).toMatch(/^\d+$/);
  expect(page.includes(`>${guestOrderNumber}<`)).toBe(false);
  expect(page.includes(historyFixtureTag)).toBe(false);
  expect(page.includes("test-Annan kunds smak")).toBe(false);

  const otherAccount = await otherSession.request("/konto");
  expect(otherAccount.status).toBe(200);
  const otherPage = await otherAccount.text();
  expect(otherPage.includes("test-Annan kunds smak")).toBe(true);
  expect(otherPage.includes("test-Sparad smak")).toBe(false);

  const signedOut = await fetch(new URL("/konto", baseUrl));
  expect(signedOut.status).toBe(200);
  const signedOutPage = await signedOut.text();
  expect(signedOutPage).toContain("<h1>Logga in</h1>");
  expect(signedOutPage).not.toContain("Orderhistorik");
  expect(signedOutPage.includes("test-Sparad smak")).toBe(false);
  expect(signedOutPage.includes("test-Annan kunds smak")).toBe(false);
});

function expectAccountLinks(page: string, label: "Konto" | "Logga in") {
  const accountLink = new RegExp(`<a\\b[^>]*href="/konto"[^>]*>${label}</a>`);
  const header = page.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  const footer = page.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
  expect(header).toMatch(accountLink);
  expect(footer).toMatch(accountLink);
}

function getFixtureSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Set DATABASE_URL before running the account tests.");
  }
  fixtureSql ??= postgres(databaseUrl, { prepare: false });
  return fixtureSql;
}

function registrationDetails() {
  getFixtureSql();
  const id = randomUUID();
  const email = `test-${id}@example.com`;
  fixtureEmails.push(email);
  return {
    firstName: `test-${id.slice(0, 8)}`,
    lastName: "test-Efternamn",
    email,
    password: `Test-9!${id}`,
    phone: "+46 70 000 00 00",
    streetAddress: "Testgatan 1",
    postalCode: "123 45",
    city: "Teststad",
  };
}

function createSession() {
  const cookies = new Map<string, string>();

  async function request(path: string, init?: RequestInit) {
    const headers = new Headers(init?.headers);
    if (cookies.size > 0) {
      headers.set(
        "Cookie",
        Array.from(cookies, ([name, value]) => `${name}=${value}`).join("; "),
      );
    }
    const response = await fetch(new URL(path, baseUrl), { ...init, headers });
    for (const header of response.headers.getSetCookie()) {
      const [pair] = header.split(";");
      const separator = pair.indexOf("=");
      const name = pair.slice(0, separator);
      const value = pair.slice(separator + 1);
      if (value) {
        cookies.set(name, value);
      } else {
        cookies.delete(name);
      }
    }
    return response;
  }

  function signIn(credentials: { email: string; password: string }) {
    return request("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: new URL(baseUrl).origin,
      },
      body: JSON.stringify(credentials),
    });
  }

  return { request, cookies, signIn };
}

async function signInForAdminPanelTest(role: "USER" | "ADMIN") {
  const session = createSession();
  const login = await session.signIn(testCredentials(role));
  expect(login.status, `Sign in with TEST_${role} credentials`).toBe(200);
  return session;
}

function testCredentials(role: "USER" | "ADMIN" = "USER") {
  const prefix = `TEST_${role}`;
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) {
    throw new Error(
      `Set ${prefix}_EMAIL and ${prefix}_PASSWORD before running the account tests.`,
    );
  }
  return { email, password };
}
