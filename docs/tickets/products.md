## 02: Browse and filter all flavours

**Owner:** Products & Cart   **User stories:** P1, P3   **Blocked by:** 01

### What to build

Let shoppers browse **Alla smaker** and select any combination of flavour categories. Provide the shared Swedish SEK formatting used by cart, checkout and account.

### Acceptance criteria

- [ ] `/` shows product cards with name, image and price, and offers **Sött & Salt**, **Hett**, **Syrligt**, **Umami** and **Vilda Kort**. Each product belongs to one category.
- [ ] Selecting multiple categories shows products from any selected category. **Alla produkter** clears the selection.
- [ ] A selection with no matches shows an empty message and offers **Alla produkter**.
- [ ] A catalogue link with only an unknown category shows all products.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/` with single, multiple, no-match and unknown category values.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 03: View a product and add it to the cart

**Owner:** Products & Cart   **User stories:** P2, P4   **Blocked by:** 02

### What to build

Let a shopper open a flavour, add one unit and see the cart badge update. Deliver the shared browser-cart operations for the cart and checkout.

### Acceptance criteria

- [ ] A product page shows its name, image, flavour description, category, price and **Lägg i varukorg**.
- [ ] An unknown product URL returns `404` and shows a link to **Alla smaker**.
- [ ] Adding the same product twice puts two units of that product in the shared cart and updates the navigation badge to reflect both units. Reloading in the same browser preserves the cart.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch known and unknown product URLs. Check cart and badge behaviour in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 04: Edit the cart and reconcile unavailable products

**Owner:** Products & Cart   **User stories:** P4   **Blocked by:** 03

### What to build

Let shoppers review the cart, change quantities or remove items, and use the current product lookup that checkout also relies on.

### Acceptance criteria

- [ ] Adding the same product twice shows one line with quantity two. Changing its quantity updates the subtotal and navigation cart count. The shopper can remove the line.
- [ ] Reloading in the same browser preserves products and quantities. The checkout sign-in case is verified in 08.
- [ ] `GET /api/cart` returns `200` with current matching products and unavailable IDs. A request without IDs returns an empty result.
- [ ] Opening the cart removes unavailable products from the saved cart and shows a Swedish notice. An empty cart offers **Alla smaker** and disables checkout. Ticket 07 applies reconciliation on checkout.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch the cart lookup with known, unavailable and no IDs. Exercise cart editing, reload and reconciliation in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 10: Explore the brand and flavour guide

**Owner:** Products & Cart   **User stories:** P3   **Blocked by:** 02

### What to build

Give shoppers two ways to discover the brand and find a flavour to try.

### Acceptance criteria

- [ ] `/var-historia` explains why the shop sells unexpected flavours.
- [ ] `/smakguiden` describes the five categories. Each category links to the catalogue with that category selected.
- [ ] Shared navigation labels point to their PRD destinations. Ticket 12 checks all five destinations on the deployed app.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch the story and guide pages and check the named destinations. Follow the category links in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 13: Show flavour details and preset ratings

**Owner:** Products & Cart   **User stories:** P7   **Blocked by:** nothing

### What to build

Give all five current flavours the descriptions, ingredients, taste profiles and preset ratings in the PRD. Shoppers can compare the ratings on cards and see the full flavour and shipping information on product details. Use the same values for fresh databases and the existing assortment, following the Stage 2 update in the ER.

### Acceptance criteria

- [ ] Each product detail shows its own description, ingredients, taste profile, whole-star rating and review count. The cards and details show the same values. A card can show **★ (4) · 12 recensioner** and the detail can show **★★★★☆ · 12 recensioner** with **4 av 5 stjärnor** as the accessible rating.
- [ ] **Frakt & färskhet** shows **Förvara påsen torrt och svalt.**, **49 kr** shipping below **350 kr**, and free shipping from **350 kr**.
- [ ] An unknown product URL returns `404`, shows **Smaken finns inte**, and links to **Alla smaker**.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch the catalogue and product pages for test-owned products. Compare their rating values and check the ingredient, taste and shipping text. Fetch an unknown product and check `404` and the catalogue link.
- [ ] Verify the fresh setup and the additive update in isolation. Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 14: Launch the homepage and move Alla smaker

**Owner:** Products & Cart   **User stories:** P5, P6   **Blocked by:** 13

### What to build

Give the shop a separate landing page at `/` and move the full filtered catalogue to `/produkter`. Shoppers can discover a random selection on the homepage and keep using their old category links.

### Acceptance criteria

- [ ] `/` shows the supplied hero photo with **Krispa utanför ramarna.**, a subheading and supporting copy, and a rolling banner based on **Vår historia**. **Börja krispa** leads to the featured selection. **Se alla smaker** opens `/produkter`.
- [ ] A fresh load draws up to four distinct featured flavours at random from the full assortment. Two loads can draw the same flavours. When the assortment is empty, the hero and **Se alla smaker** are available and no product cards appear.
- [ ] An existing `/?kategori=…` link lands on `/produkter` with every supplied category selection carried over. **Smakguiden** category links and product category breadcrumbs go directly to the filtered catalogue.
- [ ] **Alla smaker** links in the navigation, empty states and order confirmation lead to `/produkter`. The wordmark leads to `/` and existing product detail URLs still work.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/`, `/produkter` and legacy URLs with repeated category values. Verify the hero and distinct featured cards, redirect destination and filtered results. Coordinate catalogue links in shared pages with Account and Orders.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 15: Fit the catalogue and filters on tablets

**Owner:** Products & Cart   **User stories:** P6   **Blocked by:** 14

### What to build

Let shoppers filter and browse **Alla smaker** on a tablet without sideways scrolling.

### Acceptance criteria

- [ ] `/produkter` shows up to three cards per row on a tablet where space permits. Cards share the full width under the heading, at most four per row, and fit without horizontal scrolling. The filter pills wrap, remain usable, and retain multi-select and **Alla produkter**.
- [ ] The count reflects the current results, for example **5 smaker** for five matches. The sentence **Välj en eller flera kategorier. Alla produkter rensar filtreringen.** is gone.
- [ ] A filter selection with zero matches shows the empty-results message and a working **Alla produkter** reset.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/produkter` with matching and empty selections and verify the counts and reset. Verify wrapping, filter selection and layout at tablet widths in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 16: Add bags from cards and product details

**Owner:** Products & Cart   **User stories:** P5, P8   **Blocked by:** 14

### What to build

Let shoppers add one bag from a card and several bags from a product detail page. Confirm the add at the control and in the cart badge. Provide the same card behaviour for the related-flavour section in Ticket 17.

### Acceptance criteria

- [ ] On catalogue and featured cards, each press of the separate `+` button adds one bag without opening the product page. The product link still opens the details. Adding from a featured card leaves the current selection in place.
- [ ] On a product detail page, use `−` and `+` to choose a quantity and **Lägg i varukorg** to add it. The selector resets to one after the add.
- [ ] Each add updates the cart badge and shows **Smaken säkrad** beside the control. A card add briefly animates the `+` button and the badge. A detail add briefly animates the badge. With reduced motion enabled, the count and text confirmation still update.
- [ ] At quantity one, the detail page’s `−` control is disabled. The selection cannot fall below one, and changing the selection leaves the cart untouched until the shopper adds it.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch the homepage, catalogue and a known product page and check the separate add controls and product links. In the browser, check repeated adds, the detail reset, featured selection, and feedback with and without reduced motion.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 17: Find related flavours and return to browsing

**Owner:** Products & Cart   **User stories:** P7, P8   **Blocked by:** 16

### What to build

Help shoppers find more flavours on product details and get back to the listing they were browsing.

### Acceptance criteria

- [ ] **Mer knas åt folket** shows up to four other flavours. Same-category products come first, and other flavours fill remaining spaces when available. The current product is excluded.
- [ ] On related cards, each press of the separate `+` button adds one bag without opening the product page. The product link still opens the details. The card gives the same confirmation, badge update and motion behaviour as in Ticket 16.
- [ ] **Tillbaka** returns to the homepage or catalogue the shopper opened the product from. A filtered catalogue returns with its selections intact. Opening a product directly gives **Alla smaker** as the fallback.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch a test-owned product and check same-category priority, fallback, exclusion of the current product, and the related cards’ links and add controls. Use the browser to check adds and all back destinations.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 19: Add a global footer

**Owner:** Products & Cart   **User stories:** P10   **Blocked by:** 14

### What to build

Give shoppers a consistent way to navigate from the bottom of every page. Provide the account link that Ticket 20 will label according to the session.

### Acceptance criteria

- [ ] Every storefront page has the shared footer with the wordmark, tagline, **Alla smaker**, **Vår historia**, **Smakguiden**, the account link, and copyright.
- [ ] **Alla smaker** opens `/produkter`, the account link opens `/konto`, and the other links open their named destinations.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch the landing page, a product page, checkout and account and verify the same footer and destinations. Check footer layout and keyboard access on desktop and mobile in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 24: Add stock and order status

**Owner:** Products & Cart   **User stories:** O4, O6   **Blocked by:** nothing

### What to build

Give every flavour a stock of bags and every order a payment status, so Orders can hold bags at payment start and lower stock when Stripe confirms a payment. The storefront, cart, checkout and order history keep working as before.

### Acceptance criteria

- [ ] Each existing flavour has `25` bags in stock, except **Kakaokrisp** with `3`. A fresh setup seeds the same values.
- [ ] Orders placed before this update have status `paid` and no Stripe session ID. A new order from `POST /api/orders` returns `201` and is saved as `pending`.
- [ ] The database rejects negative stock, a status other than `pending`, `paid` or `cancelled`, and a Stripe session ID already used by another order.
- [ ] `products` and `orders` keep RLS enabled with no browser policies. Prices, order lines and accounts are unchanged.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post a test-owned order to `POST /api/orders` and check `201` and its saved `pending` status. Update test fixtures that insert products or orders to satisfy the new columns. Review and get approval for the update script before running it on the shared database, and tell Orders and Account when it has run.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 29: Add eleven new flavours

**Owner:** Products & Cart   **User stories:** P14   **Blocked by:** nothing

### What to build

Grow the assortment from five to sixteen flavours, so shoppers have more to try and search has enough flavours for two pages. Flavours without their own photo show a shared placeholder until one exists.

### Acceptance criteria

- [ ] **Alla smaker** shows **16 smaker**: the five current flavours and the eleven new flavours, each in its listed category, at **49 kr**. Each category shows three flavours, and **Vilda Kort** shows four.
- [ ] Each new product page shows its own description, ingredients, taste profile and preset rating from the table, and offers **Lägg i varukorg**. Each new flavour has 25 bags in stock.
- [ ] Lönnsmäll, Mangohetta and Misomagi show their own photo. The other eight new flavours show a shared placeholder image without text until their photo exists.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Use the copy in the PRD's product content for P14. Fetch `/produkter` and check **16 smaker** and the category counts. Fetch some new product pages and check name, category, price, ingredients and photo or placeholder. Add the new flavours to the fresh setup, and review and get approval for the additive update script before running it on the shared database. Tell Orders and Account when it has run.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 30: Search the flavours with pages

**Owner:** Products & Cart   **User stories:** P12   **Blocked by:** 29

### What to build

Let shoppers search the assortment from the header and page through the results, with the search term kept in the URL. Products reach Algolia through an indexing command, and the rest of the shop keeps working when Algolia doesn't answer.

### Acceptance criteria

- [ ] Every storefront page has a search field in the header, and in the mobile menu on mobile. `/kassa` and the pages under it, including the confirmation, have none. The field takes at most 50 characters. An empty or space-only search can't be submitted, and opening `/sok` with no or a blank `q` redirects to `/produkter`.
- [ ] Searching `mango` opens `/sok?q=mango` with **Sökresultat för "mango"**, the number of matching flavours, and **Mangohetta** among the cards. The search field keeps the term. Cards show the same price as the catalogue. Search matches name, category, taste profile, description and ingredients, ranked in that order.
- [ ] `/sok?q=potatis` shows eight cards and **Sida 1 av 2**. **Nästa** opens `/sok?q=potatis&page=2` with the other eight and **Sida 2 av 2**. **Föregående** is disabled on the first page and **Nästa** on the last, and both keep `q`.
- [ ] A search without matches shows **Inga smaker matchade "…".** and a link to **Alla smaker**, with no page controls.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1 of the same search.
- [ ] **Tillbaka** on a product opened from search returns to the same `/sok?q=…&page=…`.
- [ ] With a wrong Algolia key, `/sok` shows **Sökningen krånglar just nu. Bläddra bland alla smaker istället.** and a link to **Alla smaker**. The catalogue, product pages, cart and checkout still work.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Run `npm run search:index` before the tests. Fetch `/sok` for `potatis` on both pages, `mango`, `sill`, a search without matches, an invalid and a too-high page and a blank `q`. Check the status, cards, page text and links. Fetch `/` and `/kassa` and check the search field is present and absent. In the browser, check the mobile menu, **Tillbaka** and the error message with a wrong key.
- [ ] Get Account's approval before placing `SearchForm` in the header and mobile menu. Keep every Algolia call in the search adapter with a timeout, and validate `q` and `page` with Zod. Put the four Algolia variables on Vercel and in `.env.example` without values. Explain the Algolia setup and the indexing command in `README.md`, and check search on Vercel.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 31: Show sold-out flavours

**Owner:** Products & Cart   **User stories:** P13   **Blocked by:** nothing

### What to build

Show shoppers which flavours have no bags left before they try to add them, using the same rule for available bags as checkout.

### Acceptance criteria

- [ ] A flavour with no available bags shows **Slutknaprad – snart tillbaka!** on its catalogue, featured and related cards and on its product page. Search result cards show the same once Ticket 30 is in. Available bags are stock minus the bags in orders pending payment.
- [ ] A sold-out flavour's card `+` and **Lägg i varukorg** are disabled, and the cart badge doesn't change.
- [ ] When the pending order holding a flavour's last bags is cancelled, the flavour is available again on the next page load.
- [ ] A flavour with available bags keeps its add controls. Choosing more bags than are available is stopped at checkout as in O4, and the cart is unchanged.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Create a test-owned product with stock `0`, one whose bags are all held by a test-owned `pending` order, and one with bags left. Fetch their product pages and `/produkter` and check the text and the add controls. Cancel the test order and check the second product is available again. In the browser, check that pressing the disabled controls adds nothing.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 32: Sync stock to search after payment

**Owner:** Products & Cart   **User stories:** P15   **Blocked by:** 27, 30

### What to build

Replace Orders' placeholder for `syncProductStock(productIds)`, so that after Stripe confirms a payment, Algolia holds the same lowered stock as the database. A failed sync never stops a purchase, and the indexing command repairs it.

### Acceptance criteria

- [ ] After paying with the test card, each ordered flavour's record in the Algolia dashboard shows the same lowered stock as the database.
- [ ] Sending the same signed completed-payment call again leaves the Algolia record unchanged.
- [ ] With a wrong Algolia write key, payment still completes. The webhook logs the error and returns `200`, and the order is paid with its stock lowered. Running `npm run search:index` then brings Algolia back in step with the database.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Post a signed completed-payment event to `POST /api/webhooks/stripe` for a test-owned order and product whose ingredients don't contain "potatis". Read the product's Algolia record with the keys from `.env` and check its stock. Post it again and check the record is unchanged. Remove the Algolia record and the test rows in `afterAll`. Check the full purchase on Vercel and the wrong-write-key case in the browser and the Algolia dashboard.
- [ ] Build each record the same way as the indexing command and save it after the webhook's transaction, never inside it. Tell Orders when the placeholder is replaced.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 40: Share the page controls

**Owner:** Products & Cart   **User stories:** P18, A13, A14 (touchpoint)   **Blocked by:** nothing

### What to build

Move **Föregående**, **Sida X av Y** and **Nästa** out of `/sok` into the shared page controls from the touchpoints, so that the catalogue and Account's order lists can show the same controls. Search looks and works as before.

### Acceptance criteria

- [ ] `/sok?q=potatis` shows eight cards and **Sida 1 av 2**. **Nästa** opens `/sok?q=potatis&page=2` with **Sida 2 av 2**. **Föregående** is disabled on the first page and **Nästa** on the last, and both keep `q`.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, still shows **Den sidan finns inte.** and a link to page 1 of the same search.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] The existing `/sok` tests still pass. Break the shared controls once and see them fail.
- [ ] The controls take `{ page, pageCount, pageHref(page) }`, read no data, and leave checking `page` to each page. Tell Account when they are merged.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 41: Return the available bags in the cart lookup

**Owner:** Products & Cart   **User stories:** P17 (touchpoint)   **Blocked by:** nothing

### What to build

The cart lookup also tells how many bags of each product can still be bought, so that the cart and checkout can warn about lines with too many bags. The cart works as before.

### Acceptance criteria

- [ ] `GET /api/cart` returns each product's `availableQuantity`: its stock minus the bags in orders pending payment.
- [ ] An unknown product ID is still listed in `unavailableProductIds`, and the cart removes it with the notice from P4.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Create test-owned products with 0, 1, 4 and 5 available bags, counting bags held by a test-owned `pending` order. Fetch `GET /api/cart` for them and an unknown ID, and check each `availableQuantity` and `unavailableProductIds`. Remove the test rows in `afterAll`.
- [ ] Tell Orders when the field is merged, since ticket 48 waits for it.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 42: Show Fåtal kvar!

**Owner:** Products & Cart   **User stories:** P16   **Blocked by:** nothing

### What to build

Flavours that are running out get **Fåtal kvar!** wherever shoppers see them, so that they can grab the last bags in time.

### Acceptance criteria

- [ ] A flavour with 1–4 available bags shows **Fåtal kvar!** on its catalogue, featured, related and search cards. Available bags are stock minus the bags in orders pending payment, as in P13.
- [ ] Its product page shows **Fåtal kvar!** beside **Lägg i varukorg**, where **Slutsåld** shows for a sold-out flavour.
- [ ] A flavour with 5 or more available bags shows no such label. A sold-out flavour keeps **Slutknaprad – snart tillbaka!** from P13 and never shows **Fåtal kvar!**.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Create test-owned products with 0, 1, 4 and 5 available bags, counting bags held by a test-owned `pending` order. Fetch their product pages and `/produkter` and check **Fåtal kvar!** at 1 and 4 only, and **Slutknaprad – snart tillbaka!** at 0. Remove the test rows in `afterAll`. Check the cards on `/`, related cards and search in the browser, on desktop and mobile.
- [ ] `AddToCartButton` gets `isLowStock`, as in the touchpoints.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 43: Browse the catalogue in pages

**Owner:** Products & Cart   **User stories:** P18   **Blocked by:** 40

### What to build

`/produkter` shows the flavours eight at a time with the shared page controls, keeping the selected categories, so that shoppers can look through the assortment a page at a time and find their way back.

### Acceptance criteria

- [ ] `/produkter` shows eight cards per page. **Nästa** opens `/produkter?page=2` and shows **Sida 2 av 2** for the 16 flavours, with the same **Föregående**, **Sida X av Y** and **Nästa** as `/sok`. **Föregående** is disabled on the first page and **Nästa** on the last.
- [ ] Changing pages keeps the selected categories. Changing the filter opens page 1 of the new selection. The count shows every matching flavour, for example **16 smaker** on both pages.
- [ ] **Tillbaka** on a product opened from the catalogue returns to the same page and filter.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1 with the same filter. A filter without matches shows the empty message from P6 and no page controls.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/produkter` and `/produkter?page=2` and check eight cards on page 1, **Sida 1 av 2**, **Sida 2 av 2**, **16 smaker** on both, and a **Nästa** link that keeps `kategori`. Fetch an invalid and a too-high page and check **Den sidan finns inte.** Verify **Tillbaka** and the filter reset in the browser.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 44: Warn about too many bags in the cart

**Owner:** Products & Cart   **User stories:** P17   **Blocked by:** 41

### What to build

In `/varukorg`, a line with more bags than are left says how many there are and holds the shopper back from checkout until they adjust it, without changing their quantity.

### Acceptance criteria

- [ ] A cart line with more bags than are available shows **Endast X påsar kvar i lager.** beside the product in `/varukorg`, for example **Endast 2 påsar kvar i lager.**, or **Slutknaprad – snart tillbaka!** when none are left.
- [ ] The line keeps the shopper's quantity, and **Till kassan** is disabled while any line has too many bags. Lowering the quantity to the available bags, or removing the line, removes the warning, enables **Till kassan** and updates the totals.
- [ ] A line with as many bags as are available, or fewer, shows no warning.
- [ ] A product that no longer exists is still removed with the notice from P4.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/varukorg` and check `200` and the cart page. Ticket 41's test covers the numbers the warning reads. In the browser, with test-owned products at 0, 1, 4 and 5 available bags, verify the warning, the unchanged quantity, the disabled **Till kassan** in both places it appears, and the updated totals, on desktop and mobile.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 45: Shorten the flavour guide and highlight the search term

**Owner:** Products & Cart   **User stories:** P19   **Blocked by:** nothing

### What to build

The flavour guide gets a short introduction placed like the catalogue's tagline, and the search heading shows the shopper's term in the hero's lime green and shadow.

### Acceptance criteria

- [ ] `/smakguiden` shows **Fem världar. Massor av krisp.** at the bottom right of its heading section, in the position and style of **Oväntad smak. Oblygt krisp.** on `/produkter`. The longer introduction is gone.
- [ ] On `/sok`, the search term in **Sökresultat för "…"** is lime green with the dark offset shadow of the hero heading on `/`.
- [ ] A search without matches still shows **Inga smaker matchade "…".** and a link to **Alla smaker**.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `/smakguiden` and check **Fem världar. Massor av krisp.** and that the old introduction is gone. Fetch `/sok?q=mango` and check the heading. Verify the position, colour and shadow in the browser on desktop and mobile.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.

## 57: Validate the cart lookup and hand products to the search adapter

**Owner:** Products & Cart   **User stories:** P4, P12, P15   **Blocked by:** nothing

### What to build

The cart lookup turns away product IDs that aren't whole numbers, as every other Route Handler turns away invalid input. The indexing command reads the products itself and hands them to the search adapter, so the adapter only talks to Algolia, as it already does for `syncProductStock`. Search and the cart work as before.

### Acceptance criteria

- [ ] `GET /api/cart?productId=abc`, or any `productId` that isn't a whole number, returns `400` and reads no products.
- [ ] Opening the cart or checkout still removes unavailable products from the saved cart and shows a Swedish notice, as in P4.
- [ ] Running `npm run search:index` still fills the index from the database, and `/sok?q=potatis` still shows **Sida 1 av 2**.

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass.
- [ ] Fetch `GET /api/cart` with known, unknown and no IDs and check the response as before, then with `productId=abc` and check `400`. Run the indexing command once and rerun the search tests. In the browser, open `/varukorg` and `/kassa` with a cart and check that nothing changed.
- [ ] Check the IDs with Zod. Keep the search adapter's other functions and the search results unchanged.
- [ ] Follow the verification rules in `AGENTS.md` and record the test, build and lint output and manual steps.
