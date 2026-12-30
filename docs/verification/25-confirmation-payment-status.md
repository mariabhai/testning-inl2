# Ticket 25 verification

The integration tests fetched `/kassa/bekraftelse` from `npm run dev` on port 3025. They used fictional orders and a temporary second account. The test cleanup removed the fixtures. The page reads payment status from the database, so verifying this ticket requires no payment through Stripe.

## Regression check

Before the route existed, the paid-order test failed with `expected 404 to be 200`. After implementing both states, temporarily changing the pending heading produced the following failure. The original heading was restored before the full run.

```text
AssertionError: Det prasslar i kassan…: expected false to be true
Test Files  1 failed (1)
     Tests  1 failed | 3 skipped (4)
```

## Command output

```text
$ TEST_BASE_URL=http://127.0.0.1:3025 npm test
> vitest run

 ✓ tests/footer.test.ts (4 tests) 1830ms
 ✓ tests/homepage.test.ts (4 tests) 2125ms
 ✓ tests/catalogue.test.ts (5 tests) 2919ms
 ✓ tests/guide.test.ts (3 tests) 1203ms
 ✓ tests/stock-and-status.test.ts (1 test) 1853ms
 ✓ tests/checkout-demo.test.ts (1 test) 62ms
 ✓ tests/storefront.test.ts (5 tests) 588ms
 ✓ tests/related.test.ts (9 tests) 4156ms
 ✓ tests/product.test.ts (10 tests) 4238ms
 ✓ tests/cart.test.ts (2 tests) 1235ms
 ✓ tests/order-confirmation.test.ts (4 tests) 7414ms
 ✓ tests/signed-in-orders.test.ts (5 tests) 8130ms
 ✓ tests/account.test.ts (9 tests) 9232ms
 ✓ tests/orders.test.ts (6 tests) 10098ms
 Test Files  14 passed (14)
      Tests  68 passed (68)
   Duration  10.38s (transform 264ms, setup 0ms, collect 538ms, tests 55.08s, environment 1ms, prepare 726ms)

$ npm run build
> next build

▲ Next.js 16.4.6 (Turbopack)
✓ Compiled successfully in 973ms
  Finished TypeScript in 1516ms ...
✓ Generating static pages using 9 workers (17/17) in 122ms
  Finalizing page optimization ...
├ ƒ /kassa/bekraftelse

$ npm run lint
> biome check

Checked 83 files in 37ms. No fixes applied.
```

## Browser check

1. Use a disposable guest order with fictional details, one order item, and a synthetic Checkout Session ID. Open a product and add a bag. In Safari the cart badge showed one.
2. Open `/kassa/bekraftelse?session_id=<pending fixture ID>`. The badge changed to zero. The heading read **Det prasslar i kassan…** and the explanation asked the shopper to try again in a little while.
3. Click **Uppdatera**. The same confirmation reopened, still pending, with an empty cart.
4. Open the corresponding URL for a paid fixture. The receipt showed the order number, contact and delivery sections, two bags at 55 kr each, and 159 kr total including shipping.
5. For an account order, open its URL as its owner, then signed out or as another customer. Expect the receipt for the owner and HTTP 404 for the others. The integration suite verified this access matrix, missing and malformed IDs, unknown sessions, and unchanged database status.

## Final publication checks

Reran the required commands immediately before the approved commit and PR:

```text
TEST_BASE_URL=http://127.0.0.1:3025 npm test

Test Files  14 passed (14)
     Tests  68 passed (68)
  Duration  10.64s

npm run build

✓ Compiled successfully in 531ms
  Finished TypeScript in 724ms
✓ Generating static pages using 9 workers (17/17) in 119ms

npm run lint

Checked 83 files in 50ms. No fixes applied.
```

All commands exited 0. No `.env` contents were read or printed. A separate
manual pending fixture (test-owned guest order 1397) remains available for the
developer's requested check; it references no shop product and reserves no stock.
Its URL returned 200 twice with the exact pending copy and Uppdatera link, and
its database status stayed pending. Automated test fixtures were cleaned up.
Developer manual sign-off is not inferred from publication approval.

## Standards

No material violations found in the complete diff. Server Components perform
parameterized reads, cart clearing is isolated to a small Client Component,
tests use page URLs and owned fixtures, and the shared receipt avoids duplicated
markup. No additional abstractions or dependencies are needed.

## Spec

No material mismatch or scope creep. The pending/paid views, owner checks, guest
session access, 404 cases and read-only status behavior match Ticket 25. The
recorded access-control matrix is integration-test evidence, not a claim of
completed developer manual access-control verification.

Review summary: 0 standards findings and 0 specification findings. The developer
explicitly approved committing, pushing and creating the PR to main. Merging
remains unauthorized.
