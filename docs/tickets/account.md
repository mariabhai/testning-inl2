## 05: Sign in, sign out and verify the customer

**Owner:** Account   **User stories:** A2, A3   **Blocked by:** 01

### What to build

Give returning customers access to **Konto** and supply the verified current customer to account and checkout. Ticket 08 connects checkout to the sign-in return flow.

Show a first-name greeting from the customer's own saved profile. Provide the profile table and read contract used by Tickets 06 and 08.

### Acceptance criteria

- [x] Opening `/konto` signed out shows sign-in and registration options without account or order data.
- [x] Correct credentials open **Konto** with the verified email. Signing out shows the guest view again.
- [x] The account sidebar shows the email, and the welcome area shows **Hej, Alexander!** for a customer whose saved first name is Alexander. A signed-in customer without a profile sees **Hej, krispälskare!**.
- [x] Each signed-in customer sees only their own greeting. The page uses the verified session for ownership.
- [x] A wrong password returns `401`, shows a Swedish error and leaves the customer signed out.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Exercise `POST /api/auth/login` and `POST /api/auth/logout`. Check the respective `200`, `401` and `204` results and session behaviour.
- [ ] Fetch `/konto` as two distinct test-owned customers and with the profile-free designated login. Check personalization, ownership isolation, and the fallback. Verify the fresh setup and additive database update in isolation.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 06: Register and open Konto signed in

**Owner:** Account   **User stories:** A1   **Blocked by:** 05

### What to build

Let a guest make an account, save their contact and delivery profile, and reach **Konto** immediately.

### Acceptance criteria

- [x] The form requires first name, last name, email, password, phone, street address, postcode, and city. Registration accepts the phone and postcode formats from O1.
- [x] Registering with valid details returns `201` with a session and persists a profile belonging to the new Auth user. Supabase Auth handles email and password. **Konto** opens signed in immediately with the saved first-name greeting.
- [x] A password that fails the configured requirements returns `400` and shows a Swedish password error.
- [x] Invalid required profile details return `400` and show Swedish errors on the affected fields.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Exercise `POST /api/auth/register` with valid and rejected input. Verify immediate signed-in account access and that the correct contact and delivery details are saved for the new user.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 09: See your own order history

**Owner:** Account   **User stories:** A3   **Blocked by:** 05, 07

### What to build

Show the signed-in customer their past account orders at **Konto**, using the saved order lines and shipping charge.

### Acceptance criteria

- [x] `/konto` displays the signed-in customer's email and only their account orders, newest first. Each entry shows the order number, date, product names, quantities and original total.
- [x] Guest orders with the same email and orders belonging to other customers stay outside the history.
- [x] An account with no orders shows **Du har inga beställningar än**. The signed-out view exposes no account or order data.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Fetch `/konto` signed out and with test accounts. Verify empty history, order sorting, original totals and ownership isolation, including a guest order placed through `POST /api/orders` with the designated account email.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 11: Deploy Stage 1 to Vercel

**Owner:** Account   **User stories:** Stage 1 delivery   **Blocked by:** 06, 08, 09, 10

### What to build

Make the prototype available on Vercel and give teammates the setup information needed to run it.

### Acceptance criteria

- [x] The storefront is deployed to Vercel and the public catalogue opens.
- [x] `README.md` explains how to run the project. `.env.example` documents every required environment variable and real credentials stay out of Git.
- [x] Setup and delivery documentation record the required Supabase Auth settings. The prototype enables Email and new user registration, with **Confirm email** disabled so registration signs the customer in immediately.
- [x] Integration tests, build and lint pass. The deployment is ready for the Account owner to verify both journeys in 12.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Run the local Vitest integration suite against `npm run dev` and open the deployed catalogue in the browser.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 12: Verify both customer journeys on Vercel

**Owner:** Account   **User stories:** P1–P4, O1–O2, A1–A3, Stage 1 delivery   **Blocked by:** 11

### What to build

Verify the deployed storefront in the browser and record the results for the team.

### Acceptance criteria

- [x] Open all five navigation destinations. Browse and filter, open a product, update the cart and place a guest order with fictional details. Check confirmation and cart clearing.
- [x] Register or sign in, place a signed-in order and confirm that **Konto** shows it with the original total. Verify checkout sign-in preserves cart and form entries, and that a guest order using the same email stays outside the customer's history.
- [ ] Verify the specified browser recovery states, including no results, unknown product, empty cart and checkout, unavailable products, Swedish form errors and empty order history. Record the deployed URL and the outcomes.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Use the existing URL and Route Handler integration suite for local regression checks. Verify the deployed journey manually and record the results.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 18: Add mobile navigation and favicon

**Owner:** Account   **User stories:** P10   **Blocked by:** 14

### What to build

Give the storefront a compact mobile header, a clear active navigation state and the branded tab icon.

### Acceptance criteria

- [x] On mobile, the wordmark, cart and badge remain visible. The hamburger opens a menu with **Alla smaker**, **Vår historia**, **Smakguiden** and the account link. Each opens its named destination. Pressing Escape dismisses an open menu and returns focus to its button.
- [x] The active section has a pink underline, including **Alla smaker** on product details. Hovering over buttons and navigation links uses colour or background changes without adding an underline. Keyboard focus remains visible.
- [x] The browser tab shows the cobalt notched **K** on cream.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Fetch storefront pages and check the shared header, active catalogue section and favicon link. Verify the hamburger, keyboard navigation, hover and tab icon in the browser.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 20: Show sign-in state across the storefront

**Owner:** Account   **User stories:** A4   **Blocked by:** 18, 19

### What to build

Let shoppers recognize their sign-in state from any page and find **Logga ut** at the bottom of their account panel.

### Acceptance criteria

- [x] A verified signed-in customer sees **Konto** in the header, mobile menu and footer. Each account link opens `/konto`.
- [x] **Logga ut** sits at the bottom of the signed-in account panel, below **Orderhistorik**. Signing out opens the guest view and updates the shared links to **Logga in**.
- [x] With no valid session, the shared links show **Logga in** and open the sign-in view of `/konto` without account details or order history.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Fetch storefront pages and `/konto` as a guest and with the test session. Verify the labels, account destination and signed-out view. Check the mobile menu and sign-out in the browser and coordinate the shared navigation touchpoint with Products & Cart.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 21: Keep cart controls reachable on tablets

**Owner:** Account   **User stories:** P9   **Blocked by:** nothing

### What to build

Keep cart actions and the bill readable and easy to reach when tablet or mobile widths squeeze the layout.

### Acceptance criteria

- [x] **Ta bort** sits below each product name and remains visible and usable at tablet widths. When the line gets too narrow, the quantity controls and line price move below the product details.
- [x] **Notan** has clear spacing from the **Varukorg** heading and its underline. When the two columns get too narrow, the bill follows the cart lines without covering any controls.
- [x] Removing the last line shows the existing empty-cart message, links to **Alla smaker**, and disables checkout.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/varukorg` and check `200` and the initial cart content. In the browser, add a product, narrow the viewport, edit the quantity and remove the last line.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 23: Add storefront loading, error and 404 states

**Owner:** Account   **User stories:** P11   **Blocked by:** 14

### What to build

Give shoppers Swedish feedback when a page loads slowly or fails, and a clear way back to browsing from a missing page.

### Acceptance criteria

- [x] A slow page load shows a shared Swedish loading state. Existing cart, checkout and form messages keep their context.
- [x] An unexpected page error shows a shared Swedish error state with a retry action.
- [x] An unknown storefront URL returns `404`, shows a branded Swedish message and links to **Alla smaker**. An unknown product still returns `404`, shows **Smaken finns inte**, and links to **Alla smaker**.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Fetch unknown storefront and product URLs and check both `404` responses, messages and catalogue links. Exercise loading and retry with a controlled delay or failure in development.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 28: Show payment status in order history

**Owner:** Account   **User stories:** A5   **Blocked by:** 24

### What to build

Show signed-in customers whether each of their orders is paid, pending payment or cancelled, so they know which purchases went through.

### Acceptance criteria

- [x] `/konto` lists every account order newest first, including orders pending payment and cancelled orders. Each shows **Betald**, **Väntar på betalning** or **Avbruten**.
- [x] Orders placed before payments existed show **Betald**.
- [x] Opening `/konto` signed out shows the sign-in view without any orders.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Create test-owned `paid`, `pending` and `cancelled` orders for the test login, fetch `/konto` with the test session and check each label and the order. Fetch `/konto` signed out and check that no orders appear. Check the labels on desktop and mobile in the browser.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 33: Send the order confirmation after payment

**Owner:** Account   **User stories:** A6   **Blocked by:** 27

### What to build

Replace Orders' placeholder for `sendOrderConfirmation(orderId)`, so that a shopper whose payment Stripe confirms gets one confirmation email with what they bought and what it cost. A failed email never stops a purchase.

### Acceptance criteria

- [ ] After paying with the test card, the email saved on the order receives **Tack för din beställning! Order #…** from **Knas och Krisp**. It greets the contact name and shows the order number, each product with its quantity and line price, shipping, the total and the delivery address, as saved on the order. A signed-in order goes to the account email used at checkout.
- [x] The order's confirmation send time is saved when the email is sent. Sending the same signed completed-payment call again sends no second email and leaves the send time unchanged.
- [x] With a wrong Resend key, payment still completes. The webhook logs the error and returns `200`, the order is paid with its stock lowered, and no send time is saved.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Before writing the tests, send one email by hand from `onboarding@resend.dev` to `delivered@resend.dev` and check that Resend accepts it. If Resend refuses, stop and raise it with the group, as in the PRD's Open questions.
- [x] Create a test-owned `pending` order with the contact email `delivered@resend.dev`. Post a signed completed-payment event to `POST /api/webhooks/stripe` and check `200` and a saved `confirmation_email_sent_at`. Post it again and check the send time is unchanged. Remove the test rows in `afterAll`. In the browser, buy with the test card as a customer whose email is the Resend account's, and check the email. With a wrong `RESEND_API_KEY`, check that the purchase still completes and the error is logged.
- [x] Add `confirmation_email_sent_at` to `db/setup.sql`, and get the update for the shared database approved before running it, as in the ER. Call Resend with `fetch`, a five-second timeout and the `Idempotency-Key` `order-confirmation-<order number>`, and escape the customer's name and address in the email. List `RESEND_API_KEY` in `.env.example` without a value, add it on Vercel, and explain the Resend setup in `README.md`. Tell Orders when the placeholder is replaced.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 34: Send the order confirmation again from order history

**Owner:** Account   **User stories:** A7   **Blocked by:** 28, 33

### What to build

Let a signed-in customer send a paid order's confirmation to their inbox again from `/konto`, at most once a minute per order, and only for their own paid orders.

### Acceptance criteria

- [x] Each **Betald** order in `/konto` has **Skicka bekräftelsen igen**. Orders that show **Väntar på betalning** or **Avbruten** have none. While sending, the button shows **Skickar…** and is disabled. Then **Bekräftelsen är på väg till din inkorg.** appears beside that order, and the email from A6 goes to the email saved on the order.
- [x] Pressing it within a minute of the order's last confirmation, including the automatic one, returns `429`, shows **Du fick nyss en bekräftelse. Vänta en minut och försök igen.** and sends nothing.
- [x] `POST /api/confirmation-emails` returns `401` when signed out and `404` for an unknown order, another customer's order, or an order that isn't paid, and sends nothing. The button then shows **Det gick inte att skicka bekräftelsen.**
- [x] With a wrong Resend key, the call returns `503`, shows **Mejlet krånglar just nu. Försök igen om en stund.**, and leaves the send time unchanged.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Create test-owned `paid` and `pending` orders for the test login, and a test-owned guest order, all with the contact email `delivered@resend.dev`. Post to `POST /api/confirmation-emails` signed out and check `401`. With the test session, check `200` and a saved send time for the paid order, then `429` for an immediate second call, `404` for the pending and the guest order, and `400` for an invalid body. Remove the test rows in `afterAll`. In the browser, check the button only on paid orders, each message, and `503` with a wrong `RESEND_API_KEY`.
- [x] Validate the body with Zod. Give each attempt a new `Idempotency-Key` from `crypto.randomUUID()`, and save the send time only after a successful send. Keep the button a small Client Component and the rest of `/konto` on the server.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 35: Verify all three integrations on Vercel

**Owner:** Account   **User stories:** P12–P15, O4–O6, A5–A7, Stage 2 delivery   **Blocked by:** 30, 31, 32, 34

### What to build

Verify Stripe, Algolia and Resend together on the deployed app with the teacher's Definition of Done, and record the results for the team.

### Acceptance criteria

- [x] Search finds flavours, and **Föregående** and **Nästa** change page with the search term kept.
- [ ] A purchase with the test card shows the right status on `/kassa/bekraftelse`. It sends one email to the Resend account's address and lowers the stock, with the same stock in the database and in Algolia.
- [ ] Resending the same Stripe event from the Stripe Dashboard sends no extra email and lowers no stock. A webhook call with a wrong signature returns `400`.
- [ ] With a wrong Algolia key, and then with a wrong Resend key, set on Vercel, shopping and paying still work. Restore the right keys afterwards.
- [x] **Skicka bekräftelsen igen** works for the customer's own paid orders only. Record the deployed URL and the outcomes.

### Done when

The checks below reflect the group's manual sign-off in [PR #69](https://github.com/AlexJCodes/knas-och-krisp/pull/69). The acceptance list above leaves individual dashboard outcomes unchecked where the repository has no separate result for them.

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Run the full local Vitest suite against `npm run dev` as the regression check. Verify the deployed journey by hand, using the Vercel webhook endpoint and its own `STRIPE_WEBHOOK_SECRET`, and record the results.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

### Verification on 2026-12-10

The initial run tested commit `cd172715d468a3aa3e01a79b91b45a4766dfed74` against the [Vercel storefront](https://knas-och-krisp-taupe.vercel.app). The group recorded the browser and provider dashboard checks as done by hand for the Stage 2 closeout and approved the verification in [PR #69](https://github.com/AlexJCodes/knas-och-krisp/pull/69). The table preserves the original HTTP and integration test results. The approval gives no per-check dashboard results. See the [Stage 2 audit](../stage-2/etapp-2-checklista.md) for what the available evidence covers.

| Criterion | Evidence |
| --- | --- |
| Search and pagination | All 9 search tests passed against Vercel. `mango` returned Mangohetta. `potatis` returned two pages of eight distinct flavours, and both navigation links kept `q=potatis`. |
| Test-card payment, email and stock | Local tests verified that payment start creates a Stripe test session, a signed payment moves the confirmation from pending to paid, Resend accepts a confirmation for its test address, and Algolia receives the lowered database stock. |
| Stripe replay and signature | The deployed endpoint returned `400` for a bad Stripe signature. Local replay tests left stock, the Algolia record and the email send time unchanged. |
| Invalid Algolia and Resend keys | With invalid Algolia search and write keys in the local server process, search showed the fallback, the catalogue and checkout returned `200`, and the payment tests passed despite the logged sync failure. With an invalid Resend key in a separate run, the webhook returned `200`, marked the order paid, lowered stock and left the send time empty. |
| Resend from order history | All 6 confirmation email tests passed against Vercel with test-owned fixtures and the Resend test address. Resend accepted the test-address send for the owner of a paid order. The API returned `429` for an immediate second attempt, `401` signed out and `404` for pending, guest and other customers' orders. |

Local command output. The full suite passed on Node 26.8.2. Build and lint passed on the project's Node 22.23.5 runtime.

```text
$ npm test
Test Files  26 passed (26)
     Tests  140 passed (140)

$ npm test -- --maxWorkers=1  # Node 22.23.5
Test Files  2 failed | 24 passed (26)
     Tests  2 failed | 138 passed (140)

$ npm test -- tests/order-confirmation.test.ts  # Node 22.23.5
Test Files  1 passed (1)
     Tests  5 passed (5)

$ npm run build
✓ Compiled successfully in 8.1s
  Finished TypeScript in 32.1s ...
✓ Generating static pages using 21 workers (24/24) in 1441ms

$ npm run lint
Checked 126 files in 259ms. No fixes applied.
```

The build and lint output is from a clean LF copy of the commit. The first build in the Windows checkout included TypeScript files from older worktrees under `build/`, and the first lint run reported CRLF formatting differences. As a negative control, the Mangohetta test failed with an invalid local search key and passed with valid configuration in the full suite. No hosted service configuration was changed.

The default parallel run on Node 22 timed out in 15 tests. The one-worker retry timed out in the rollback test and one confirmation test. The rollback test's `ALTER TABLE` was waiting for an exclusive lock on the shared database, so its SQL statement was canceled. A database check found no queued order-item locks, leftover temporary constraint or orders from the canceled test. All five confirmation tests passed on a focused rerun. The separate final Node 22 regression is recorded under [Ticket 58](#ticket-58-verification-on-2026-12-10).

#### Browser and dashboard verification steps

1. On Vercel, search for `potatis`. Click **Nästa**, then **Föregående**, and check that `q` stays in the address bar. Search for `mango` and check for **Mangohetta**.
2. Sign in with the demo customer whose email matches the Resend account. Record stock for one flavour in Postgres and Algolia. Buy one bag with the Stripe test card and fictional delivery details. Check the paid confirmation, one matching email in the inbox and a stock decrease of one in both places.
3. Confirm the deployed webhook uses its own `STRIPE_WEBHOOK_SECRET`, separate from local Stripe CLI forwarding. Replay that checkout's `checkout.session.completed` event from the Stripe Dashboard to the deployed webhook. Check for HTTP `200`, the same stock and send time, and no extra email.
4. Open `/konto` as the owner. Check that the resend button appears only on paid orders and that it sends after the one-minute wait. Open `/konto` as another test customer and verify that the order and its button are absent.
5. Configure a separate Stripe test endpoint for the preview and store its signing secret in the preview's `STRIPE_WEBHOOK_SECRET`. The current Vercel project lists this variable for Production only. In the preview, set `ALGOLIA_SEARCH_API_KEY` to an invalid value and complete a test purchase via the catalogue. Check the search fallback and paid status, then restore the key. To check a failed stock sync, use an invalid `ALGOLIA_WRITE_API_KEY` with a disposable test product and index. After restoring the write key, run `npm run search:index` against that test index and verify stock agrees with the database. In a separate preview run, set an invalid `RESEND_API_KEY` and complete a test purchase. Check paid status and the logged email rejection. Restore the valid preview configuration and confirm search and email work again.

## 36: Open the admin panel

**Owner:** Account   **User stories:** A8   **Blocked by:** nothing

### What to build

Give the shop's admin a private area. An admin signed in on `/konto` sees **Admin**, which opens the admin panel and its menu. Signed-out visitors are sent to sign in, and customers see **Ingen åtkomst**. The three admin pages are empty until tickets 37–39 fill them.

### Acceptance criteria

- [x] Signed in as an admin, `/konto` shows **Admin**, which opens `/admin`. A signed-in customer's `/konto` has no **Admin** link.
- [x] `/admin`, `/admin/ordrar` and `/admin/lager` share a menu with **Översikt**, **Orderingång** and **Lager**, each opening its page.
- [x] Opening any admin page signed out redirects to the sign-in view of `/konto`. A signed-in customer sees **Ingen åtkomst** and no admin data.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Make the test admin by hand in Supabase (_Authentication → Users → Add user_, with _Auto Confirm User_) and add its row to `admins` in the SQL editor. Put its email and password in `.env` as `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD`, list both in `.env.example` without values, and explain how to make an admin in `README.md`.
- [x] Fetch `/admin`, `/admin/ordrar` and `/admin/lager` signed out and check the redirect to `/konto`. With the test customer session, check **Ingen åtkomst** and no admin data, and no **Admin** link on `/konto`. With the test admin session, check `200`, the admin menu, and **Admin** on `/konto`.
- [x] Add `admins` to `db/setup.sql`, and get update 1 for the shared database approved before running it, as in the ER. Each admin page calls `getCurrentAdmin()` itself, because the admin layout alone protects nothing.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 37: Restock flavours from suppliers

**Owner:** Account   **User stories:** A9   **Blocked by:** 32, 36

### What to build

Let the admin see each flavour's stock and register purchases from fictional suppliers, so that a sold-out flavour can be bought again in the shop and shows its new stock in search. A purchase is the only way stock rises.

### Acceptance criteria

- [x] `/admin/lager` lists every flavour with **Inköpspris**, **I lager**, **Reserverade** (bags in orders pending payment), **Tillgängliga**, and **Slut** when no bags are available.
- [x] Under **Nytt inköp**, the admin chooses **Leverantör** and **Smak**, enters **Antal påsar** from 1 to 1000, and presses **Registrera inköp**. **Inköpet är registrerat.** appears, the flavour's stock rises by that number, and the purchase tops **Senaste inköp**, the latest ten, with date, supplier, flavour, bags and cost at the flavour's purchase price. A sold-out flavour can be bought in the shop again.
- [x] After the purchase, search holds the flavour's new stock. With a wrong Algolia write key, the purchase is still saved and the error is logged.
- [x] `POST /api/admin/purchases` with 0 bags, or an unknown supplier or flavour, returns `400`, shows **Kontrollera leverantör, smak och antal.** and changes nothing. It returns `401` when signed out and `403` for a signed-in customer.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] With the test admin session, create a test-owned product with stock `0` and post a purchase from a seeded supplier. Check `201`, the raised stock, a saved purchase with the product's purchase price, the product page no longer sold out, and the purchase on `/admin/lager`. Read the product's Algolia record and check its stock. Post 0 bags and an unknown flavour and check `400` and no change, then check `401` signed out and `403` with the test customer session. Remove the purchases, the Algolia record and the product in `afterAll`. Check the wrong-write-key case in the browser.
- [x] Agree the change to `products` with Products & Cart first. Add `suppliers` with its three seeded suppliers, `purchases` and `products.cost_ore` to `db/setup.sql`, and get update 2 for the shared database approved before running it, as in the ER. Update test fixtures that insert products so they satisfy the new column.
- [x] Validate the body with Zod, and call `getCurrentAdmin()` in the route itself. Save the purchase and raise the stock in one transaction, then call `syncProductStock([productId])` after the commit and log a failure. Keep the purchase form a small Client Component and the rest of `/admin/lager` on the server.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 38: See incoming orders

**Owner:** Account   **User stories:** A10   **Blocked by:** 24, 36

### What to build

Show the admin every order that has come in, guest and account orders alike, with its status and total. The page only reads: nothing on it changes an order.

### Acceptance criteria

- [x] `/admin/ordrar` lists every order newest first, guest and account orders alike, with order number, date, contact name, email, **Gäst** or **Konto**, **Betald**, **Väntar på betalning** or **Avbruten**, and the total from its saved lines and shipping.
- [x] Nothing on the page changes an order.
- [x] A signed-in customer opening `/admin/ordrar` sees **Ingen åtkomst** and no orders.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Create test-owned guest and account orders with each status. Fetch `/admin/ordrar` with the test admin session and check their rows, labels, **Gäst** or **Konto**, totals and newest-first order. Check **Ingen åtkomst** with the test customer session. Remove the test rows in `afterAll`.
- [x] Read the orders on the server from their saved lines and shipping charge, as order history does, with no Route Handler.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 39: Follow revenue and gross profit

**Owner:** Account   **User stories:** A11   **Blocked by:** 26, 37

### What to build

Show the admin the revenue, the number of paid orders and the gross profit of all paid orders. To make the profit right, each new order line saves its flavour's purchase price when payment starts, and older orders get the flavour's current purchase price.

### Acceptance criteria

- [x] `/admin` shows **Omsättning**, all paid orders' lines plus shipping, **Betalda ordrar**, their number, and **Bruttovinst**, the sum over paid orders' lines of (price − purchase price) × bags, without shipping. Orders pending payment and cancelled orders don't count. The figures cover all time.
- [x] Each new order line saves its flavour's purchase price at payment start, and orders from before the admin panel get the flavour's purchase price. A paid test order raises **Omsättning** by its total and **Bruttovinst** by its lines' profit.
- [x] A signed-in customer opening `/admin` sees **Ingen åtkomst** and no figures.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] With the test admin session, compute revenue, paid count and gross profit with `sql` and check that `/admin` shows the same values. Post a test order and check its lines' saved purchase price. Mark a test-owned order paid through a signed webhook event and check that `/admin` rises by its total and profit. Check **Ingen åtkomst** with the test customer session. Remove the test rows in `afterAll`.
- [x] Ticket 26 is listed as a reminder: change `POST /api/orders` as Stripe left it, and agree the change, and the change to the order tables, with Orders first. Its request and response stay the same.
- [x] Add `order_items.unit_cost_ore` to `db/setup.sql`, and get update 3 for the shared database approved before running it, as in the ER. Deploy it together with the change to `POST /api/orders`. Update test fixtures that insert order lines so they satisfy the new column.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 50: Empty the cart on sign-out

**Owner:** Account   **User stories:** A12   **Blocked by:** nothing

### What to build

Signing out empties the cart in that browser, so that the next person can't see or buy the customer's products. A guest who signs in still keeps the cart.

### Acceptance criteria

- [x] Signed in, add two bags and press **Logga ut**. The cart badge shows nothing and `/varukorg` shows the empty cart. Signing in again doesn't bring the bags back.
- [x] A guest who signs in keeps the cart, as in P4 and O2.
- [x] If signing out fails, the customer stays signed in and the cart is unchanged.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Post to `POST /api/auth/logout` with the test session and check `204`, then fetch `/konto` and check the guest view. In the browser, sign in, add bags, sign out, and check the empty badge and cart, and that signing in again leaves it empty. Sign in as a guest with bags in the cart and check they stay.
- [x] Call `clearCart()` from `useCart()` only after a `204`. Products & Cart's files stay unchanged.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 51: Page through the order history

**Owner:** Account   **User stories:** A13   **Blocked by:** 40

### What to build

`/konto` shows the order history five orders at a time with the shared page controls. The page is in the URL, so reloading stays on it.

### Acceptance criteria

- [x] `/konto` shows five orders per page, newest first, with **Föregående**, **Sida X av Y** and **Nästa** as on `/sok`. **Nästa** opens `/konto?page=2`, and reloading stays on that page.
- [x] Each order keeps its status, and **Skicka bekräftelsen igen** works on every page, as in A5 and A7.
- [x] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1. An account with no orders shows **Du har inga beställningar än** and no page controls.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Create seven test-owned orders for the test account and fetch `/konto` and `/konto?page=2` with the test session. Check five orders and then the rest, newest first, the page labels, and **Den sidan finns inte.** for an invalid and a too-high page. Remove the test rows in `afterAll`. Press **Skicka bekräftelsen igen** on page 2 in the browser.
- [x] `getOrderHistory(userId, page)` returns `{ orders, totalCount }`, ordered by `created_at` and then `id`, as in the touchpoints and the ER.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 52: Page through incoming orders

**Owner:** Account   **User stories:** A14   **Blocked by:** 40

### What to build

`/admin/ordrar` shows twenty orders at a time with the shared page controls, so that the list stays readable as orders come in. The admin check stays on the page itself.

### Acceptance criteria

- [x] `/admin/ordrar` shows twenty orders per page, newest first, with **Föregående**, **Sida X av Y** and **Nästa**. **Nästa** opens `/admin/ordrar?page=2`, and reloading stays on that page.
- [x] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1.
- [x] A signed-in customer opening `/admin/ordrar?page=2` sees **Ingen åtkomst** and no orders, as in A10.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] With the test admin session, fetch `/admin/ordrar` and `/admin/ordrar?page=2` and check twenty orders on page 1, newest first, and the page labels. Create test-owned orders if the shop has too few for two pages, and remove them in `afterAll`. Check an invalid and a too-high page, and **Ingen åtkomst** on `?page=2` with the test customer session.
- [x] Order the list by `created_at` and then `id`, as in the ER.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 53: Compact the account page and refresh the sign-in campaign

**Owner:** Account   **User stories:** A15, A16   **Blocked by:** nothing

### What to build

On `/konto`, the account panel takes only the space it needs, with **Logga ut** below the quick links. Signed out, the campaign shows the Lönnsmäll photo and **Dina** gets the hero's shadow.

### Acceptance criteria

- [x] On `/konto`, the account panel with the greeting, email and quick menu is only as tall as its content and keeps the same height however many orders there are. In the two-column layout it starts level with the first order card. There is clear space between the email and quick links.
- [x] **Logga ut** sits at the bottom of the account panel, below the quick links, as in A4.
- [x] The page fits mobile, tablet and desktop widths without horizontal scrolling. Opening `/konto` signed out still shows the sign-in view without account data, as in A3.
- [x] The signed-out `/konto` shows the Lönnsmäll product photo instead of the illustration.
- [x] **Dina** in the campaign heading has the dark offset shadow of **utanför** in the hero on `/`.
- [x] A signed-in customer's `/konto` shows no campaign.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Fetch `/konto` signed out and check the Lönnsmäll photo and campaign heading. Fetch it with the test session and check the greeting, email and **Logga ut** in the account panel and no campaign.
- [x] On mobile, tablet and desktop, open `/konto` signed in and signed out. Compare the panel height with few and several orders. Check the gap between the email and quick links, then use **Logga ut** from the panel. Where there is room for two columns, check that the panel starts level with the first order card. On narrow screens, check that the panel stacks above the history. Check for horizontal scrolling and compare the shadow on **Dina** with **utanför** on `/`.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 54: Standardise integration adapters

**Owner:** Account   **User stories:** P12–P15, O4–O6, A6–A7, Stage 2 delivery   **Blocked by:** nothing

### What to build

Keep the Stripe, Algolia and Resend provider adapters together so the team can find the external service calls while the existing checkout, search and order emails work as before.

### Acceptance criteria

- [x] Search still returns Mangohetta for `mango`.
- [x] A guest can start a Stripe test payment and open the paid confirmation.
- [x] The confirmation email API returns `401` to a signed-out visitor and sends from an eligible paid order for its owner.

### Done when

- [x] The recorded suite passes with 140 tests in 26 files. The signed-out resend test returns `401` after the import correction and returned `500` with the old import restored. Build and lint pass in a clean LF checkout.
- [ ] Record the ticket's manual results for search, Stripe test payment and resend from `/konto`.

Commit `15bef3eecabf012ef6d982a830db1ae778056aea` moved Stripe and Resend to `lib/integrations/payment.ts` and `lib/integrations/email.ts` and updated callers and the PRD. Algolia already used `lib/integrations/search.ts`. The two moved files kept their server-only guards, timeouts and idempotency behavior. [PR #68](https://github.com/AlexJCodes/knas-och-krisp/pull/68) records the automated results and the remaining browser checks at the time of merge. [Ticket 35](#35-verify-all-three-integrations-on-vercel) and [Ticket 58](#ticket-58-verification-on-2026-12-10) provide later verification of the deployed integrations.

## 56: Validate sign-in, registration and the order pages with Zod

**Owner:** Account   **User stories:** A1, A2, A13, A14   **Blocked by:** nothing

### What to build

Sign-in and registration check their input with Zod, like the other Route Handlers. A sign-in that isn't even shaped like one now gets `400` instead of `401`. `/konto` and `/admin/ordrar` check `page` with Zod, as `/sok` does. Customers see the same messages as before.

### Acceptance criteria

- [ ] A sign-in request with no body, or with an email or password that isn't text, returns `400` and leaves the customer signed out.
- [ ] A wrong password still returns `401`, shows a Swedish error, and leaves the customer signed out.
- [ ] Registration accepts the Swedish phone and postcode formats listed in O1. Invalid required profile details return `400` and show the same Swedish field errors as before. A password that fails the configured requirements returns `400` and shows a Swedish password error.
- [ ] On `/konto` and `/admin/ordrar`, a `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post a sign-in with no body and with a password that isn't text and check `400`. The existing registration, sign-in and page tests still pass. Check an invalid and a too-high page on both pages.
- [ ] Keep the phone and postcode rules in the registration route. Orders' checkout schema stays unchanged. The origin checks, the `403` for a signed-in caller and immediate sign-in after registration stay as they are.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 58: Finish the documentation and audit the Stage 2 requirements

**Owner:** Account   **User stories:** Stage 2 delivery, final review   **Blocked by:** 55, 56, 57

### What to build

The repo describes the shop as delivered. Every point in the teacher's Stage 2 checklist is marked with the evidence behind it, the gaps in the ticket record are closed, and the final test run is recorded honestly.

### Acceptance criteria

- [x] The Stage 2 checklist is audited against the code, tests and recorded results. Each point is marked passed, failed or not checked, with its evidence and owner. It notes that the group has already checked Stage 1.
- [x] The audit records two readings of the assignment: a guest owns an order through the browser that paid for it (O5), and the admin route answers `401` when signed out and `403` to a signed-in customer (A9).
- [x] `account.md` has an entry for ticket 54, the adapter files moved into the integrations folder. Ticket 35's **Done when** is ticked, and its "remain open" text says the browser and dashboard checks were done by hand and approved in PR #69.
- [x] `README.md` explains local setup, all three services, `GUEST_ORDER_SECRET`, the tests and deployment. `.env.example` lists every key without a value.
- [x] The full suite runs once on Node 22 while no one else uses the database, and the result is recorded as it is, with the commit it ran on.

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass.
- [x] Run `npm test`, `npm run build` and `npm run lint` on the final `main` and record the output. Open the deployed shop and check that search, a guest test-card purchase and `/konto` still work.
- [x] Change only documentation. A failure found in the audit is reported to its owner, not fixed in this ticket.
- [x] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

### Ticket 58 verification on 2026-12-10

The [Stage 2 audit](../stage-2/etapp-2-checklista.md) records the evidence and responsible roles. The broad validation findings belong to Products & Cart and Account. The group owns the missing prompt-log records and the checks that need submission or dashboard evidence.

Checked that all 151 checklist items retained their wording and gained a status, owner and evidence, that the audit's local links resolve and that all 20 environment entries are blank. The checklist check flagged a status removed from a temporary copy and passed with the complete audit. Earlier integration negative controls are recorded in [Ticket 55](../verification/55-guest-confirmation-cookie.md) and [Ticket 57](../verification/57-cart-lookup-zod.md).

#### Local commands

`main` was at `3eb3e34862c2be00c9e9c35d881151ca81d9eda7`. All three commands ran on Node 22.23.5 in a clean LF checkout. The group reserved the shared database for the single full Vitest run against `npm run dev`. One worker kept test files from contending for the rollback test's exclusive table lock. The rollback test passed.

```text
$ npm test -- --maxWorkers=1
Test Files  26 passed (26)
     Tests  147 passed (147)
  Duration  272.92s

$ npm run build
✓ Compiled successfully in 5.6s
  Finished TypeScript in 6.4s ...
✓ Generating static pages using 21 workers (24/24) in 724ms

$ npm run lint
Checked 127 files in 378ms. No fixes applied.
```

#### Deployed browser checks

Verified in Edge on the [Vercel storefront](https://knas-och-krisp-taupe.vercel.app).

| Check | Result |
| --- | --- |
| Search | `/sok?q=potatis` showed **Sida 1 av 2**. Clicking **Nästa** and **Föregående** switched pages and kept `q=potatis` in the URL with `page=2` and `page=1`. |
| Guest payment | Bought one Mangohetta with the Stripe test card and fictional contact details. Stripe showed **TEST MODE**. The confirmation showed **TACK FÖR DITT KNAS!**, order 6252, total 98 kr and a cart count of zero. Opening the same confirmation in an InPrivate window showed **SIDAN FINNS INTE**. |
| `/konto` | The signed-out page showed the login form and **Skapa konto**. Signed-in order history is covered by `tests/account.test.ts` and the earlier Ticket 35 resend tests against Vercel. |

To repeat the browser check, search for `potatis` and open both pagination links, then add one available flavour and complete guest checkout with the documented Stripe test card. Confirm that the paid order opens and the cart clears. Open `/konto` signed out and check the login form and registration link. Open the order confirmation in a separate private window to check the guest cookie restriction. The earlier local ownership check is recorded in [Ticket 55](../verification/55-guest-confirmation-cookie.md).
