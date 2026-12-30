# Ticket 57 verification

## Automated checks

`tests/cart.test.ts` calls `GET /api/cart` on the running development server. The new test sends `productId=abc`, `productId=0`, and a valid test-owned ID together with `1.5`, and expects `400` with only `{ error }` in the body each time. The ID rule is the same as in `POST /api/orders`, a whole number from 1, so `0` is turned away too. The existing tests for known, unknown and no IDs are unchanged and still pass. The test only uses the `test-…` rows the file already creates and removes in `afterAll`.

The new test failed first against the old route, which answered `abc` with `200` and empty lists:

```text
FAIL  tests/cart.test.ts > GET /api/cart returns 400 when a productId isn't a whole number
AssertionError: expected 200 to be 400
```

With the Zod check in place:

```text
$ npx vitest run tests/cart.test.ts
Test Files  1 passed (1)
     Tests  4 passed (4)

$ npm run search:index
Sent 16 products to Algolia. It can take a few minutes before search shows them.

$ npx vitest run tests/search.test.ts
Test Files  1 passed (1)
     Tests  9 passed (9)

$ npm test
Test Files  26 passed (26)
     Tests  147 passed (147)

$ npm run build
Compiled successfully; /api/cart is dynamic.

$ npm run lint
Checked 128 files in 29ms. No fixes applied.
```

The indexing command has no automated test, because it has no route or page. It was run once after the change, and the search tests, including **Sida 1 av 2** for `/sok?q=potatis`, were run again against the refilled index.

The route was also fetched with curl:

| Query | Status | Body |
| --- | --- | --- |
| `productId=1&productId=999999` | `200` | Product 1 with its available bags, and `["999999"]` as unavailable |
| none | `200` | `{ "products": [], "unavailableProductIds": [] }` |
| `productId=abc` | `400` | `{ "error": "Kontrollera produkterna i din varukorg." }` |
| `productId=1&productId=1.5` | `400` | The same error |
| `productId=0` | `400` | The same error |

## Reviews

The standards review found no hard violations. The product ID rule is written again instead of shared with `POST /api/orders`, because that file belongs to Orders. `indexAllProducts` keeps its name, as the ticket keeps the adapter's functions. The new test checks three inputs in one loop, which the review called a minor judgement call.

The spec review found nothing missing and no scope creep. The Zod check runs before the empty-cart return and before any product is read. The search adapter now only imports the product type, and the indexing command reads the products and passes them in, the same way `syncProductStock` does.

## Manual checks

1. Add two flavours to the cart, open `/varukorg`, and check that the lines, totals and **Till kassan** look as before.
2. Open `/kassa` with the same cart and check that the summary looks as before.
3. In DevTools, change one `productId` in the `knas-och-krisp-cart` entry in `localStorage` to an ID that doesn't exist, such as `999999`, and reload `/varukorg` and `/kassa`. The line is removed and the Swedish notice shows.
4. Open `/api/cart?productId=abc` in the browser. It returns `400` with **Kontrollera produkterna i din varukorg.**
5. Open `/sok?q=potatis`. It shows **Sida 1 av 2**.
