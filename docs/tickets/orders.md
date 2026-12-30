## 07: Place a guest order

**Owner:** Orders   **User stories:** O1, O2, P4   **Blocked by:** 04

### What to build

Let a guest review a cart, enter fictional delivery details and place an order. Confirm the saved order and clear the cart after success.

### Acceptance criteria

- [ ] Opening `/kassa` with an empty cart shows an empty state and a link to **Alla smaker**. Checkout removes unavailable products from the saved cart and shows a Swedish notice.
- [ ] Checkout asks for name, email, phone, street address, postcode and city. It accepts fictional details, Swedish mobile and landline formats with `0`, `+46` or `0046` and common spacing, and a five-digit postcode with or without a space after the third digit.
- [ ] Checkout shows subtotal, shipping and total before submission. A `349 kr` subtotal shows `49 kr` shipping and `398 kr` total. Shipping is free from `350 kr`.
- [ ] Invalid contact or delivery details return `400`, show Swedish errors by the affected fields and create no order.
- [ ] A valid guest submission returns `201`. Confirmation shows the order number, products, quantities, shipping, total, and contact and delivery details. The cart clears after success.
- [ ] The server calculates totals from current prices and the shipping rule. Client-provided prices and shipping amounts have no effect.
- [ ] A successful submission saves the order and its items in one transaction. A controlled item-write failure rolls back the order and all its items.
- [ ] An empty item array, missing, invalid, unknown or duplicate product IDs, and zero, negative or non-integer quantities return `400` and create no order or items.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Use `POST /api/orders` to check totals below and at the shipping threshold, response status and test-owned persisted rows. Verify invalid input creates no rows and a controlled item-write failure rolls back.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 08: Resume checkout and order while signed in

**Owner:** Orders   **User stories:** O1, O2, A2, P4   **Blocked by:** 05, 07

### What to build

Let a shopper open signed-in checkout with saved contact and delivery details, or sign in from guest checkout and resume with the cart and details they already entered. Use the verified session for account orders.

### Acceptance criteria

- [ ] Guest checkout shows **Har du redan ett konto? Logga in för att spara din beställning i din orderhistorik.** Choosing **Logga in** preserves the cart and form entries. Returning to checkout displays the verified account email.
- [ ] Signed-in checkout prefills name, phone, street address, postcode, and city from the customer's own profile. A customer with no profile can enter those fields manually. Resumed checkout keeps existing form entries ahead of saved defaults.
- [ ] The customer can change delivery details for the current order. The order stores those details and the verified account email. The saved profile remains unchanged, and later profile changes leave prior orders unchanged.
- [ ] A valid signed-in submission returns `201`, belongs to the verified customer and uses the verified account email in the order and confirmation.
- [ ] A guest can successfully order using any valid email, including an account email. The order stays a guest order.
- [ ] Checkout preserves the cart and entered details on submission errors, and removes unavailable lines when the order response identifies them.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Use `POST /api/orders` for a signed-in order and a guest order with the designated account email. Check saved ownership and resolved email, including when the signed-in request supplies a different email. Exercise checkout resume in the browser.
- [ ] Verify checkout prefill, the missing-profile case and preserved entries using test-owned profiles. Check the order snapshot after an individual edit and confirm it does not write changes to the profile. Coordinate the shared validation rules and the server-side profile lookup with Account.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 22: Clarify the checkout demo and summary

**Owner:** Orders   **User stories:** O3   **Blocked by:** nothing

### What to build

Make the demo instructions clear in checkout and confirmation, and give **Ditt kap** space at narrow widths.

### Acceptance criteria

- [ ] The checkout form and successful order confirmation show **Detta är en demobutik. Alla fakturor går till vår lärare Sibars AB.** with a decorative Swish icon. Both state that no payment takes place and ask shoppers to use fictional contact and delivery details.
- [ ] **Ditt kap** has clear spacing from the **Kassa** heading and its underline. On narrow screens the summary sits below the contact and delivery section and above the submit button.
- [ ] Submitting invalid delivery details shows the existing Swedish field errors and keeps the checkout form and demo notice visible. The submission creates no order.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/kassa` and check `200` and the initial checkout content. Reuse the order API regression tests. In the browser, check the notice and summary before and after ordering, and check the invalid-details case.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 25: Show payment status on the confirmation page

**Owner:** Orders   **User stories:** O5   **Blocked by:** 24

### What to build

Give the shopper a confirmation page to return to after paying, which shows whether Stripe has confirmed the payment. The page only reads the order and never changes it.

### Acceptance criteria

- [ ] For a paid order, `/kassa/bekraftelse?session_id=…` shows the order number, products, quantities, shipping, total, and contact and delivery details.
- [ ] While the payment is pending, the page shows **Det prasslar i kassan…** and **Stripe knaprar fortfarande på din betalning. Tryck på Uppdatera om en liten stund.** **Uppdatera** reloads the page. Opening or reloading the page never changes the order's status.
- [ ] Opening the page clears the cart.
- [ ] A signed-in order's page opens only for its signed-in owner. A guest order's page opens for anyone with its session ID. An unknown or malformed session ID, or another customer's order, returns `404`.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Create test-owned `paid` and `pending` orders with their own session IDs, a guest order and an order owned by another account. Fetch `/kassa/bekraftelse` for each, signed in with the test login and signed out, and check the status, content and `404` cases. Check that the status in the database is unchanged afterwards. Verify the cleared cart and **Uppdatera** in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 26: Pay for an order with a test card

**Owner:** Orders   **User stories:** O4, O2, O3   **Blocked by:** 24, 25

### What to build

Let a shopper pay with a Stripe test card inside the checkout. The order is saved as pending, priced from the database, and holds its bags for 30 minutes. A sold-out flavour or an unreachable Stripe gives a clear Swedish message and keeps the cart.

### Acceptance criteria

- [ ] Submitting valid details with **Till betalning** returns `201` and saves the order as pending payment, priced from the database. Stripe's embedded payment form replaces the contact and delivery form in `/kassa`. **Ditt kap** stays visible with **Vi håller dina påsar i 30 minuter.**
- [ ] The demo notice in checkout and confirmation reads **Detta är en demobutik med Stripes testläge. Betala med testkortet 4242 4242 4242 4242, valfritt framtida datum och valfri CVC.** and still asks for fictional contact and delivery details. The Swish icon and the teacher invoice line are gone.
- [ ] Stripe shows the same products and quantities as **Ditt kap**, a **Frakt** line when shipping applies, and the same total. Paying with `4242 4242 4242 4242` opens `/kassa/bekraftelse`.
- [ ] Leaving or reloading `/kassa` before paying keeps the cart. Reloading shows the form again, and submitting it starts a new order.
- [ ] Ordering more bags than are available returns `400` and creates no order. Available bags are stock minus the bags in orders pending payment. Checkout names each affected flavour, for example **Kakaokrisp är slutknaprad just nu, men den kommer snart tillbaka. Ta bort den eller minska antalet i varukorgen för att fortsätta.**, links to `/varukorg`, and leaves the cart unchanged.
- [ ] When Stripe can't be reached, the submission returns `503`, shows **Betalningen är inte tillgänglig just nu. Försök igen om en stund.**, cancels the new order, and keeps the form and cart.
- [ ] The existing O1 and O2 validation still returns `400` with the same Swedish messages and creates no order, now validated with Zod.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post a valid test order to `POST /api/orders` and check `201`, a client secret, a saved `pending` order and database prices. Create a test-owned `pending` order that holds a test-owned product's bags, request more than remain, and check `400`, `soldOutProductIds` and no new order. Update the O1–O2 tests that read the old confirmation response. In the browser, pay with the test card, check Stripe's lines and total, and check the `503` message with an invalid Stripe key.
- [ ] Get approval for `stripe`, `zod`, `@stripe/stripe-js` and `@stripe/react-stripe-js` as agreed in planning. Keep every Stripe call in the payment adapter with a timeout. Only the publishable key may use `NEXT_PUBLIC_`.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 27: Confirm payment through the Stripe webhook

**Owner:** Orders   **User stories:** O6   **Blocked by:** 26

### What to build

Let Stripe tell the shop when a payment is complete or a session has expired. A verified payment marks the order paid and lowers stock once, then hands over to the confirmation email and the search update. An expired session releases the held bags.

### Acceptance criteria

- [ ] A signed completed-payment call to `POST /api/webhooks/stripe` returns `200`. It marks the order paid and lowers each product's stock by its ordered quantity in one transaction. It then calls `sendOrderConfirmation(orderId)` and `syncProductStock(productIds)`, once each.
- [ ] Sending the same signed call again returns `200` and changes nothing. There is no second stock reduction, email or search update.
- [ ] A call with a missing or invalid signature returns `400` and changes no order or stock.
- [ ] A signed expired-session call returns `200` and cancels the order if it is still pending. Its bags become available again. A paid order stays paid.
- [ ] If sending the confirmation or the search update fails, the error is logged, the other step still runs, and the call returns `200`.
- [ ] Other Stripe events return `200` and change nothing.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Sign test events with `STRIPE_WEBHOOK_SECRET` and post them to `POST /api/webhooks/stripe` for test-owned orders and products. Check paid status and lower stock, no change for a repeated event, `400` and no change for a bad signature, cancellation for an expired session, a paid order kept paid by a later expiry, and `200` for an ignored event. Buy with the test card through `stripe listen` and see `/kassa/bekraftelse` change to paid after **Uppdatera**.
- [ ] Ship placeholders for `sendOrderConfirmation(orderId)` and `syncProductStock(productIds)` that do nothing, for Account and Products & Cart to replace. Set up the Stripe test keys on Vercel and a separate Vercel webhook endpoint with its own `STRIPE_WEBHOOK_SECRET`. List the Stripe variables in `.env.example` without values, and explain the Stripe setup and local forwarding in `README.md`.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 46: Accept only matching payments in the webhook

**Owner:** Orders   **User stories:** O7   **Blocked by:** nothing

### What to build

The Stripe webhook marks an order paid only when Stripe reports it paid, in SEK, with the order's saved total. Anything else leaves the order pending. The order transaction's rollback test from O2 comes back.

### Acceptance criteria

- [ ] A signed completed-payment call whose payment status is paid, in SEK, with the order's saved total (lines plus shipping) marks the order paid as in O6.
- [ ] A signed completed-payment call whose payment status isn't paid, or whose currency or amount doesn't match the saved order, returns `200`, logs the error and changes nothing: the order stays pending, its stock is unchanged, and no email or search update is sent. The order is cancelled when its session expires, as in O6.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Sign completed-payment events with `STRIPE_WEBHOOK_SECRET` for test-owned `pending` orders and post them to `POST /api/webhooks/stripe`: one that matches, one with a payment status that isn't paid, and one with the wrong amount. Check `200` for each, paid with lower stock for the first, and `pending` with unchanged stock for the others. Buy with the test card through `stripe listen` and see the order become paid.
- [ ] Restore the O2 rollback check: make an item write fail on test-owned data and check that no part of the order is saved.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 47: Confirm the payment automatically

**Owner:** Orders   **User stories:** O8   **Blocked by:** nothing

### What to build

While a payment is pending, `/kassa/bekraftelse` checks again by itself every two seconds for up to 30 seconds, so that the paid confirmation appears without the shopper pressing **Uppdatera**. The page re-reads itself on the server, with no new Route Handler.

### Acceptance criteria

- [ ] While the payment is pending, `/kassa/bekraftelse` shows a small loading indicator labelled **Kollar betalningen…** and checks the order again every two seconds. As soon as the webhook has marked the order paid, the page shows the paid confirmation from O5 without a press on **Uppdatera**.
- [ ] A new check never starts before the previous one is done. The checks stop after 30 seconds, when the order is no longer pending, or when the shopper leaves the page. The indicator then disappears and **Uppdatera** still reloads the page.
- [ ] Checking never changes the order's status. An unknown session still returns `404`, as in O5.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/kassa/bekraftelse` for a test-owned `pending` order and check **Kollar betalningen…**. Mark it paid with a signed webhook event, fetch again, and check the paid confirmation without the indicator. Fetch an unknown session and check `404`. In the browser, pay with the test card through `stripe listen`, see the confirmation appear without pressing **Uppdatera**, and check that the checks stop after 30 seconds while `stripe listen` is off.
- [ ] Keep the client part to the small component that checks again. The rest of the page stays on the server.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 48: Warn and block too many bags in checkout

**Owner:** Orders   **User stories:** O9   **Blocked by:** 41

### What to build

Checkout shows which flavours have too few bags and holds payment back until the shopper adjusts the cart. When stock changes after checkout was shown, payment start reports the current number for each affected flavour.

### Acceptance criteria

- [ ] A product in **Ditt kap** with more bags than are available shows **Endast X påsar kvar i lager.**, or **Slutknaprad – snart tillbaka!** when none are left, as in P17. **Till betalning** is disabled while any product has too many bags, and the cart keeps its quantities.
- [ ] If the stock changes after checkout was shown, submitting returns `400` with each affected product's available bags. Checkout shows the current number beside that product, keeps the O4 instruction and link to `/varukorg`, creates no order and leaves the cart unchanged.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post an order for more bags than a test-owned product has available, counting bags held by a test-owned `pending` order, and check `400`, `soldOutProductIds`, the product's number in `availableQuantities`, and no new order. In the browser, verify the warning and the disabled **Till betalning**, then lower the stock in another tab after checkout was shown and check the server's number.
- [ ] Read the available bags from the cart lookup's `availableQuantity` (ticket 41), and add `availableQuantities` to the `400` response as in the touchpoints.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 49: Compact the checkout form and clarify the payment layout

**Owner:** Orders   **User stories:** O10, O11   **Blocked by:** nothing

### What to build

The contact and delivery form takes less space, and the payment step is easy to read on every screen: the summary comes first on mobile, and Stripe's form sits in a bordered box that matches the checkout.

### Acceptance criteria

- [ ] In `/kassa`, **E-postadress** and **Telefonnummer** share a row, and so do **Postnummer** and **Ort**. On mobile each field has its own row.
- [ ] **Till betalning** is as wide as its text, not the whole form.
- [ ] Invalid details still show the existing Swedish errors beside the affected fields and return `400`, as in O1.
- [ ] On mobile, **Ditt kap** sits above Stripe's payment form. On desktop the form and **Ditt kap** sit in two balanced columns.
- [ ] Stripe's form has a border, radius and padding that match the other checkout boxes, with space below its last element before the next section and the footer.
- [ ] Mobile, tablet and desktop widths show no horizontal scrolling, and paying with the test card still opens `/kassa/bekraftelse`.
- [ ] When Stripe can't be reached, checkout still shows the `503` message from O4 and keeps the form.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/kassa` and check `200` and the form's fields and labels. The O1 tests still pass for the `400` cases. In the browser, verify the paired fields, the button width, the payment layout and border, and no horizontal scrolling on mobile, tablet and desktop, and pay with the test card.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 55: Open a guest confirmation only in the paying browser

**Owner:** Orders   **User stories:** O5   **Blocked by:** nothing

### What to build

A guest order's confirmation opens only in the browser that started its payment, so that a copied or leaked link shows no one else the guest's contact and delivery details. Payment start gives that browser a signed access cookie, and the confirmation page checks it. Returning from Stripe, **Uppdatera** and the automatic checks work as before, and signed-in orders keep their owner check.

### Acceptance criteria

- [ ] A signed-in order's page opens only for its signed-in owner. A guest order's page opens only in the browser that started its payment, for seven days, including **Uppdatera** and the automatic checks. An unknown or malformed session ID, another customer's order, or a guest order opened in another browser or after its seven days, returns `404`.
- [ ] A guest order's `201` from `POST /api/orders` sets its access cookie. Without `GUEST_ORDER_SECRET` on the server, the submission returns `500` and creates no order.
- [ ] Opening or reloading the page never changes the order's status, and opening it still clears the cart, as in O5.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post a guest test order and fetch its confirmation with the cookie from the `201` for `200`, then without it and with a wrong value for `404`. Fetch a malformed session ID, such as `abc`, for `404`. The signed-in owner cases still pass. Remove the test rows in `afterAll`.
- [ ] Pay as a guest with the test card, locally and on Vercel. Check that the confirmation turns paid by itself, then open its URL in a private window and check `404`.
- [ ] Set the cookie as in the Guest order access touchpoint: an HMAC-SHA256 of the session ID with `node:crypto`, compared with `timingSafeEqual`, `SameSite=Lax`, no new library and no database change. Check `session_id` with Zod. The Stripe webhook stays unchanged.
- [ ] Add `GUEST_ORDER_SECRET` to `.env.example` without a value and explain in `README.md` how to make one. Tell the group before merging, so everyone adds it to their `.env`, and agree with the Vercel project owner to add it to Production and Preview.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.
