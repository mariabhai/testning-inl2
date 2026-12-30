# Ticket 55 verification

## Automated checks

`tests/order-confirmation.test.ts` calls `POST /api/orders` and `/kassa/bekraftelse` on the running development server. The new test posts a real guest order for a `test-…-guest` product and reads the `guest_order_<order number>` cookie from the `201`. The cookie has `HttpOnly`, `SameSite=Lax`, `Path=/kassa/bekraftelse` and `Max-Age=604800`. The confirmation returns `200` with that cookie, and `404` with no cookie or a wrong value, without showing the guest's email. The existing guest fixtures are inserted directly, so the test signs their cookie from `GUEST_ORDER_SECRET` in the test environment, the same way the webhook tests sign with `STRIPE_WEBHOOK_SECRET`. The owner test checks that a signed-in order opens only for its owner, and that a guest order without its cookie returns `404` whether or not someone is signed in. `?session_id=abc` was added to the malformed IDs. The test creates only `test-…` rows and removes them in `afterAll`. Neither the agent nor the logs read or display `.env` values.

The new test first failed because no cookie was set. With the code in place, the running server still returned `500`, because the developer's `.env` had no `GUEST_ORDER_SECRET` yet. That showed the missing-secret check before the order is saved. After the developer added the secret and restarted the server, the test failed once on a duplicate test category name, then passed once its rows had their own `-guest` names.

To check that the tests can fail, the page's guest cookie check was temporarily disabled. Both guest tests then failed with `expected 200 to be 404`. After the check was restored:

```text
$ npx vitest run tests/order-confirmation.test.ts
Test Files  1 passed (1)
     Tests  6 passed (6)

$ npm test
Test Files  26 passed (26)
     Tests  141 passed (141)

$ npm run build
Build finished; /api/orders and /kassa/bekraftelse are dynamic.

$ npm run lint
Checked 128 files in 26ms. No fixes applied.
```

The `500` without `GUEST_ORDER_SECRET` has no automated test, because the tests run against a server that has the secret. It is checked by hand below.

## Reviews

Standards review found no hard violations. A comment now explains why the lengths are compared before `timingSafeEqual`. The test keeps its own HMAC copy instead of importing the app's helper, so a wrong implementation can't make it pass.

Spec review found nothing missing. The Stripe return URL, **Uppdatera** and the automatic checks all request `/kassa/bekraftelse`, which matches the cookie's path, and `SameSite=Lax` lets the cookie through on the top-level return from Stripe. The seven-day limit comes from the cookie's `Max-Age`, as the Guest order access touchpoint allows, since the database stores no token.

## Manual checks

The developer reported that the local manual checks below work. Blocked requests to Stripe's analytics hosts in DevTools come from ad blockers or tracking protection and don't affect checkout.

1. Pay as a guest with `4242 4242 4242 4242`. The confirmation turns paid by itself.
2. Open the same confirmation URL in a private window. It shows `404`.
3. Open `/kassa/bekraftelse?session_id=abc`. It shows **Sidan finns inte** with status `404`.
4. Sign in and pay. Your own order's confirmation still opens.
5. Comment out `GUEST_ORDER_SECRET` in `.env`, restart, and submit checkout. It shows **Det gick inte att spara beställningen. Försök igen.**, `POST /api/orders` returns `500`, and the newest order ID in Supabase is unchanged. Restore the same value and restart.

## Still to do on Vercel

The Vercel project owner needs to add a new `GUEST_ORDER_SECRET` to Production and Preview, not the local value, and redeploy. Then repeat steps 1 and 2 on the deployed app. Until the secret is there, the deployed checkout returns `500`. Each group member also needs the secret in their own `.env` before checkout and the tests work locally.
