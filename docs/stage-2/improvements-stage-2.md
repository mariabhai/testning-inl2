## Stripe – Payment reliability improvements

Identified during the review of Ticket 26 (PR #38).

- [ ] **Timeout handling:** Verify the Stripe session state before cancelling an order and releasing stock when the payment outcome is uncertain.
- [ ] **Idempotency:** Prevent duplicate orders, payment sessions and stock reservations when retrying checkout.
- [ ] **Stock reservations:** Prevent unnecessary additional reservations when reloading or restarting checkout.
- [ ] **Cart handling:** Clear purchased items only after verified payment. Preserve newly added items.
- [ ] **Integration tests:** Restore the order transaction rollback test and add coverage for concurrent checkouts, duplicate submissions and network failures.
- [ ] **Separation of concerns:** Standardise the integration adapters under `lib/integrations/`.

## Stripe – Webhook improvements

- [ ] Verify `payment_status`, currency and payment amount against the saved order before marking it as paid.
- [ ] Add recovery handling for valid payment events received before the corresponding Stripe session ID has been saved.
- [ ] Improve recovery for failed post-payment integrations without repeating stock reductions.
- [ ] Add integration tests for concurrent webhook deliveries and transaction rollback.

### Dependencies

- Complete Ticket 27 (Stripe webhook) before implementation.
- Review which improvements have already been addressed by subsequent tickets.
- Preserve existing Stripe, Algolia and Resend integration contracts.

**Priority:** High  
**Suggested reasoning effort:** High

---

## Stripe – Automatic payment confirmation

**Owner:** Orders  
**Related ticket:** 25  
**Priority:** High

- [ ] Automatically refresh the payment status every two seconds while the order is pending.
- [ ] Display the paid order confirmation as soon as the webhook confirms payment.
- [ ] Add a subtle loading indicator matching our visual identity.
- [ ] Stop polling after 30 seconds or when the component unmounts. Prevent overlapping requests.
- [ ] Retain the manual refresh button as a fallback.
- [ ] Preserve existing security checks and the read-only confirmation flow.

**Suggested reasoning effort:** Medium

---

## Inventory – Stock loss (Svinn)

**Owner:** Account

**Related tickets:** 37 and 39

- [ ] Add **Registrera svinn** to `/admin/lager`. The admin selects a flavour, enters the number of bags and chooses **Skadad förpackning**, **Provsmakning** or **Övrigt**.
- [ ] Save the flavour, quantity, reason, registration date and current purchase price per bag. Show recent losses in Lager with quantity and total cost in kronor.
- [ ] Save the loss and lower stock in one transaction. Reject quantities above available stock after pending-order reservations. Sync the updated stock to Algolia after the transaction commits and log a sync failure.
- [ ] Show **Svinnkostnad** in `/admin`, grouped by registration date and using the saved purchase price in öre. Show **Bruttovinst efter svinn** as gross profit less that cost for the selected period.
- [ ] Verify stock reduction, reservation protection, historical cost and admin access with test-owned fixtures.

---

## Account – Sign-in campaign

**Owner:** Account  
**Related ticket:** 06  
**Priority:** Low

- [ ] Replace the illustration on the signed-out `/konto` page with the product image `public/products/version-2/lonnsmall_v2.png`.
- [ ] Add a dark offset shadow to "Dina", matching "utanför" in the hero on `/`.

**Suggested reasoning effort:** Low

---

## Checkout – Stripe payment layout improvements

**Owner:** Orders
**Related tickets:** 25, 26
**Priority:** Medium

### Acceptance criteria

- [ ] Display the order summary above the Stripe payment form on mobile, allowing customers to review their order before entering payment details.
- [ ] Add a border around the Stripe payment container, consistent with the existing visual identity.
- [ ] Increase spacing and padding around the payment container on desktop, and leave enough space below the embedded form that its last element does not sit against the next section or footer.
- [ ] Maintain a balanced two-column layout on desktop.
- [ ] Keep border radius, spacing and alignment consistent with the existing checkout components.
- [ ] Prevent horizontal overflow on smaller screens.
- [ ] Preserve the existing Stripe payment functionality.
- [ ] Verify the layout on mobile, tablet and desktop.

**Suggested reasoning effort:** Low

---

## Checkout – Compact form layout

**Owner:** Orders
**Related ticket:** 07
**Priority:** Low

- [ ] Place **E-postadress** and **Telefonnummer** side by side on the same row in the contact and delivery form on `/kassa`.
- [ ] Place **Postnummer** and **Ort** side by side on the same row.
- [ ] Make the **Till betalning** button fit its content instead of spanning the full width of the form.
- [ ] On mobile, the paired fields stack on separate rows.
- [ ] Preserve the existing labels, validation and error messages.

**Suggested reasoning effort:** Low

---

## Products & Checkout – Stock availability feedback

**Owner:** Products & Cart / Orders (coordinate ownership when creating tickets)
**Related tickets:** 24, 26, 31
**Priority:** High

### Acceptance criteria

- [ ] Show **Fåtal kvar!** on product cards when 1–4 bags are available, and no low-stock indicator when 5 or more are available.
- [ ] Show **Endast X påsar kvar i lager.** beside each affected product in `/varukorg` and `/kassa` when the requested quantity exceeds the available quantity, including when X is 0.
- [ ] Keep the customer's requested quantity unchanged when stock is insufficient. Prevent payment from starting until the customer adjusts the cart; update the warning and totals as quantities change.
- [ ] If stock changes after the cart or checkout was displayed, show the current product-specific available quantity returned by the server when payment starts. Keep the cart unchanged so the customer can adjust it.

### Technical requirements

- [ ] Expose the available quantity through the existing product and cart API contracts, using PostgreSQL stock minus pending reservations. Coordinate contract changes between Products & Cart and Orders.
- [ ] Reuse existing product components and stock validation. Preserve the order transaction and Stripe payment behaviour.
- [ ] Test the new messages and payment blocking at 0, 1, 4 and 5 available bags and when the requested quantity exceeds availability. Check the cart and checkout on desktop and mobile.

Ticket 31 already specifies the sold-out state and the stock-minus-reservations rule. Ticket 26 already specifies server-side stock validation, a product-specific checkout error and an unchanged cart when stock is insufficient; those requirements still apply.

**Suggested reasoning effort:** High

---

## Account – Compact account sidebar

**Owner:** Account
**Related tickets:** 06, 28
**Priority:** Medium

### Acceptance criteria

- [ ] Reduce the height of the left-hand account container on `/konto` by sizing it to its content instead of stretching it to match the order history.
- [ ] Reduce unnecessary padding and whitespace between account details and the quick-menu navigation links.
- [ ] Keep the quick menu and align the container with the top of the account content.
- [ ] Preserve the existing visual identity and responsive layout.
- [ ] Ensure that additional orders do not affect the height of the account container.
- [ ] Verify the layout on mobile, tablet and desktop.

The separate **Account – Order history layout** improvement covers moving **Logga ut** below the order history and the spacing around that button.

**Suggested reasoning effort:** Low

---

## Account – Order history layout

**Owner:** Account
**Related ticket:** 06
**Priority:** Low

- [ ] Place **Logga ut** below the order history on the signed-in `/konto` page, with clear spacing after the last order.

**Suggested reasoning effort:** Low

---

## Cart – Hybrid cart persistence

**Owner:** Products & Cart
**Coordinate with:** Account & Orders
**Priority:** High

### Problem

The cart currently uses a shared localStorage key. Products remain in the cart when a customer signs out or another customer signs in or registers in the same browser.

### Proposed improvement

Keep guest carts in localStorage and store authenticated customers' carts in PostgreSQL.

### Acceptance criteria

- [ ] Keep guest carts in localStorage and store authenticated customers' carts in the database.
- [ ] Isolate carts between guests and individual customer accounts. A newly registered account must not inherit the previous customer's cart in the same browser.
- [ ] Restore a customer's saved cart when signing in, including on another device.
- [ ] Merge guest and customer carts when signing in or registering, without duplicate products or quantities from repeated merge requests.
- [ ] Preserve the customer's saved cart when signing out, and update the cart badge and contents when authentication changes.
- [ ] Preserve cart contents when payment fails or is cancelled. After verified payment, remove only purchased quantities and keep items added later.
- [ ] Preserve existing stock validation and reservation behaviour.

### Technical considerations

- [ ] Introduce a `cart_items` table with appropriate constraints and RLS.
- [ ] Implement server-side cart API endpoints with authorization checks.
- [ ] Reuse the existing `CartProvider` and `useCart` interface where possible.
- [ ] Prevent race conditions, lost updates and stale state during authentication transitions.
- [ ] Handle legacy localStorage data safely.
- [ ] Add integration and regression tests.
- [ ] Update the PRD, ER and affected integration contracts when this improvement is planned.

The Stripe payment reliability section already tracks clearing purchased items only after verified payment; the criterion above specifies how that works with saved carts.

### Planning

Resolve architectural decisions, ownership, dependencies and edge cases through `$grill-me` before creating implementation tickets.

**Suggested reasoning effort:** High

---

## Account & Admin – Order history pagination

**Owner:** Account
**Related tickets:** 28, 34, 38
**Priority:** Medium

- [ ] Display five orders per page in `/konto` and twenty orders per page in `/admin/ordrar`.
- [ ] Implement server-side pagination using SQL `LIMIT` and `OFFSET`, with newest orders first.
- [ ] Display **Föregående**, **Sida X av Y** and **Nästa**, matching the existing search pagination.
- [ ] Preserve the current page when refreshing.
- [ ] Preserve existing authorization checks, order statuses and resend functionality.
- [ ] Handle empty results and invalid page parameters.
- [ ] Add integration tests for pagination and verify desktop and mobile layouts.

**Suggested reasoning effort:** Medium

---

## Flavour guide – Shorter introduction

**Owner:** Products & Cart
**Related ticket:** 10
**Priority:** Low

- [ ] Replace the introduction on `/smakguiden`, "Fem smakvärldar. Massor av oväntat krisp. Börja där det känns rätt – eller prova allt.", with **"Fem världar. Massor av krisp."**
- [ ] Place it at the bottom right of the heading section, matching the position and style of "Oväntad smak. Oblygt krisp." on `/produkter`.

**Suggested reasoning effort:** Low

---

## Search – Highlighted search term

**Owner:** Products & Cart  
**Related ticket:** 30  
**Priority:** Low

- [ ] Display the search term in the `/sok` heading, `Sökresultat för "<search term>"`, in lime green with the same dark offset shadow as the hero on `/`.

**Suggested reasoning effort:** Low

---

## Products – Catalogue pagination

**Owner:** Products & Cart  
**Related ticket:** 02  
**Priority:** Low

- [ ] Display eight products per page on `/produkter`, with **Föregående**, **Sida X av Y** and **Nästa** matching `/sok`.
- [ ] Preserve the selected categories when changing page. Return to the first page when the filter changes.
- [ ] Keep the product count showing all matching products, not only those on the current page.
- [ ] Return to the same page and filter when using **Tillbaka** on a product page.

**Suggested reasoning effort:** Medium


