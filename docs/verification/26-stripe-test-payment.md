# Ticket 26 verification

## Integration and build checks

The integration suite runs against `npm run dev`. It creates only `test-…` database fixtures and removes them in `afterAll`.

The stock reservation test passed. I deliberately reversed its availability comparison and saw `expected 503 to be 400`; after restoring the comparison the test passed again. A test with the unavailable Stripe configuration confirmed that a failed payment start leaves a saved order as `cancelled` with no session ID. The checkout page test passed.

```text
$ TEST_BASE_URL=http://127.0.0.1:3025 npm test
Test Files  4 failed | 12 passed (16)
     Tests  10 failed | 82 passed (92)
```

Nine failures expected `201` but received `503` from payment start because the initial Stripe secret was not accepted. The remaining failure was an Account test that reported unset admin test credentials. No key contents were read or printed.

```text
$ npm run build
✓ Compiled successfully in 1187ms
  Finished TypeScript in 1931ms ...
✓ Generating static pages using 9 workers (20/20) in 153ms

$ npm run lint
Checked 93 files in 70ms. No fixes applied.
```

After the developer replaced the Stripe secret, the full suite passed against the restarted dev server:

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  16 passed (16)
     Tests  93 passed (93)
```

The build compiled, passed TypeScript, and generated 20/20 static pages. After making the payment-start test require `201` and a saved pending Stripe session, the suite passed again:

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  16 passed (16)
     Tests  93 passed (93)

$ npm run lint
Checked 93 files in 63ms. No fixes applied.

$ npm run build
✓ Compiled successfully in 372ms
  Finished TypeScript in 1109ms ...
✓ Generating static pages using 9 workers (20/20) in 120ms
```

## Browser checks

On `/kassa`, the empty cart showed its empty state. I added Jordgubbsstök from `/produkter`, opened checkout, and saw the contact and delivery form, Stage 2 demo notice, 49 kr product, 49 kr shipping, 98 kr total, and **Till betalning**. Submitting empty details showed the existing Swedish field errors. Reloading restored the form and kept the cart badge at one.

I also added four Kakaokrisp bags, above its stock of three, and submitted fictional valid details. Checkout named Kakaokrisp in the sold-out message and linked to `/varukorg`; the cart badge still showed five bags. The API stock test confirmed `400` and no new order. I declined Chrome's offer to save the fictional address.

On the production server at port 3030, fictional `test-browser-ticket26` details returned `201` and switched `/kassa` to the payment view with the 30-minute notice. The embedded form showed the unavailable message because the browser publishable key is absent. A temporary test checked only presence and prefix, printed no key, and removed the test-owned pending order in `afterAll`; the diagnostic test was then deleted.

I restarted that built server with a deliberately invalid test secret. Reloading `/kassa` restored the form and kept the cart badge at one. Submitting `test-browser-ticket26-failure@example.com` showed **Betalningen är inte tillgänglig just nu. Försök igen om en stund.** while the form, summary, and cart remained. A temporary database check confirmed the saved order was `cancelled` with no Stripe session ID, then removed that test-owned order. I deleted the temporary test and stopped the invalid-key server.

After the developer added the publishable test key, a temporary test confirmed its presence and `pk_test_` prefix without displaying its value. I deleted that test and rebuilt. Reloading `/kassa` restored the form and kept the cart badge at one; submitting fictional `test-browser-ticket26-success@example.com` details started a new order. Embedded Stripe Checkout loaded beside **Ditt kap** and the 30-minute notice. Its expanded breakdown showed Jordgubbsstök 49 kr, Frakt 49 kr, and total 98 kr, matching **Ditt kap**.

I entered the documented sandbox card and declined Chrome's offer to save it. Stripe returned to `/kassa/bekraftelse`; the cart badge was zero and the pending notice appeared. A temporary read-only Stripe session check confirmed `payment_status` was `paid`. The database order remained `pending` because Ticket 27's webhook is not yet implemented. The check removed this test-owned order in `afterAll`, and I deleted the temporary test. The browser test for a named sold-out product was performed earlier with stock exceeded; the pending-reservation calculation was verified through the Route Handler integration test.

## Configuration rerun

After the developer reported the keys and a restarted server, the full suite passed 84 of 93 tests. All admin checks passed. The nine remaining failures expected `201` from valid order submissions and received `503`.

A temporary diagnostic checked only secret-key presence, test-key prefix and Stripe API reachability. It printed no key value. The original secret was present and had the test prefix, but Stripe returned `StripeAuthenticationError` to a read-only API call. The temporary diagnostic file was removed. The developer replaced that secret, after which all integration tests passed.

Final checks after the publishable-key update:

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  16 passed (16)
     Tests  93 passed (93)

$ npm run build
✓ Compiled successfully in 582ms
  Finished TypeScript in 1001ms ...
✓ Generating static pages using 9 workers (20/20) in 112ms

$ npm run lint
Checked 93 files in 45ms. No fixes applied.
```

## Pending confirmation layout follow-up (2026-12-07)

The pending confirmation page now uses a scoped layout: a centered 720px maximum column, a heading capped at 42px, closer vertical spacing, a notice inside that column, and a content-width **Uppdatera** button. The paid confirmation and checkout form keep their existing styles.

I temporarily changed the pending heading and ran the existing URL-based confirmation integration test. Two pending-page checks failed on the missing heading. After restoring it, all four confirmation tests passed. The full checks against the existing development server then passed:

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  16 passed (16)
     Tests  93 passed (93)

$ npm run build
✓ Compiled successfully in 632ms
  Finished TypeScript in 1262ms ...
✓ Generating static pages using 9 workers (20/20) in 103ms

$ npm run lint
Checked 93 files in 66ms. No fixes applied.
```

A fictional, test-owned pending order was kept for the developer's responsive browser checks. Its URL returned `200` with the pending heading, demo notice, **Uppdatera**, and the scoped layout class. Computer Use was unavailable, so the developer performed the mobile, tablet and desktop visual checks.

The developer manually checked the page at 390px, 768px and 1440px, including **Uppdatera**, and reported that all checks passed. A parameterized deletion matching the fixture's exact test name, email and synthetic session ID removed exactly one test-owned pending order. The changes were held uncommitted while the final diff was presented for review.

### New fix branch on latest main

PR #38 had already merged, so the four-file layout fix was preserved as a patch and carried to `fix/26-pending-confirmation-layout` based on the freshly fetched `origin/main` at `9da329a`. The carried patch matched the backup byte for byte. Main's intervening Account changes did not modify the pending confirmation page or checkout stylesheet. The developer's responsive browser sign-off therefore applies to this branch.

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  16 passed (16)
     Tests  94 passed (94)

$ npm run build
✓ Compiled successfully in 600ms
  Finished TypeScript in 1332ms ...
✓ Generating static pages using 9 workers (20/20) in 152ms

$ npm run lint
Checked 93 files in 41ms. No fixes applied.
```
