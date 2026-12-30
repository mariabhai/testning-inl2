# Ticket 27 verification

## Automated checks

The webhook test calls `POST /api/webhooks/stripe` on a running development server. It signs test events with the configured `STRIPE_WEBHOOK_SECRET`, creates only `test-…` products and orders, reads their resulting status and stock, and removes those rows in `afterAll`. Neither the agent nor the logs read or display `.env` values.

The first completed-payment test failed with HTTP `404` before the route existed. With the route implemented, it passed. A first local run returned `400` because the test and server did not share a webhook signing secret; a temporary test-only secret proved the handler, and the final runs used the developer's locally configured secret without displaying it.

```text
$ TEST_BASE_URL=http://127.0.0.1:3001 npx vitest run tests/stripe-webhook.test.ts
Test Files  1 passed (1)
     Tests  4 passed (4)

$ TEST_BASE_URL=http://127.0.0.1:3001 npm test
Test Files  17 passed (17)
     Tests  98 passed (98)

$ npm run build
Compiled successfully; TypeScript passed; 21/21 static pages generated.

$ npm run lint
Checked 97 files. No fixes applied.
```

The completed-payment test checked HTTP `200`, `pending` to `paid`, stock 5 to 3 for two ordered bags, then a second signed event returned `200` and left stock at 3. A later signed expiry left that paid order paid. Other tests checked `400` for absent or invalid signatures without order or stock changes, cancellation on expiry with the held bags released, and `200` with no changes for an unrelated signed event.

The email and search handoffs are no-op placeholders for Tickets 33 and 32. The route calls each once after the paid transaction and catches their errors separately. Their call counts and failure behavior are not observable through this ticket's HTTP test while the placeholders do nothing; the later adapter tickets must verify those effects.

## Browser and Stripe listener

The developer installed Stripe CLI, configured the local signing secret and started `stripe listen` for completed and expired Checkout Sessions forwarded to port 3001. After restarting the development server, a private Firefox window at `http://localhost:3001` completed a guest purchase of one Jordgubbsstök for 98 kr with the documented Stripe test card and fictional contact details. The confirmation showed order **1956** and `test-webhook-20261207-01@example.com`; the cart count was zero. The server log showed `POST /api/webhooks/stripe 200`. The listener's own terminal output was not captured.

The confirmation was already in its received-order state when the browser returned, so its **Uppdatera** link was absent. Reloading the page in Firefox still showed order 1956. The developer's subsequent read-only database check reported that order 1956 was `paid` and Jordgubbsstök stock was 24 versus the reported starting value of 25 for one ordered bag. This is consistent with one stock reduction, but the read-only check did not establish a historical before/after record. The automated test above verified one stock reduction after a repeated signed event. The separate Vercel webhook and signing secret had not yet been verified.

Manual check:

1. Keep `npm run dev -- --port 3001` and the Stripe listener running.
2. Open `http://localhost:3001/produkter`, add one flavour, and complete checkout with fictional contact and delivery details and card `4242 4242 4242 4242`.
3. On `/kassa/bekraftelse`, press **Uppdatera** and check that the paid confirmation appears.
4. Check `stripe listen` for the `checkout.session.completed` delivery and HTTP `200`.
5. Provide the fictional checkout email or order number. Query only that order and its products to confirm `paid` and stock lowered by its ordered quantities. Redeliver that event and confirm HTTP `200` with no further stock change.

## Hosted webhook access check

On 2026-12-07, I checked the available integrations and local tooling without opening `.env` or displaying any secret. The Vercel and Stripe plugins are available but not connected. Vercel CLI is not installed or linked in this workspace. Stripe CLI is installed, but its account query reported that no API keys or login are configured for that CLI session. Computer Use could not connect to either the browser host or native apps. Consequently, I could not inspect the Stripe Dashboard's endpoint list or Vercel's environment-variable list, and **cannot say whether either setting already exists**. Neither service was changed.

The webhook route exists only in this uncommitted ticket branch; it is absent from `origin/main`. A hosted `checkout.session.completed` delivery to the new route cannot be verified with HTTP `200` until this code is deployed to the Vercel URL being tested. No commit, push, PR or deployment was made.

After the branch is deployed, the project owner can complete the hosted check:

1. In Vercel, identify the deployed HTTPS URL that actually contains `/api/webhooks/stripe`, and the environment used by that deployment. In **Project → Settings → Environment Variables**, check for `STRIPE_WEBHOOK_SECRET` in that same environment. Check the Stripe test keys there as well. If a value is added or changed, redeploy; an existing deployment does not inherit later environment-variable changes. [Vercel environment-variable guide](https://vercel.com/docs/environment-variables/managing-environment-variables)
2. In Stripe **test mode**, open **Workbench → Webhooks** and inspect the destination list for that exact `https://<deployed-host>/api/webhooks/stripe` URL. If absent, create a destination for **events on your account** using **Snapshot** payloads and only `checkout.session.completed` and `checkout.session.expired`. This handler reads the Checkout Session from `event.data.object`. [Stripe webhook setup](https://docs.stripe.com/webhooks)
3. Use that destination's own signing secret as Vercel's `STRIPE_WEBHOOK_SECRET` in the matching environment. Keep it separate from the local `stripe listen` secret. Do not send either value to the agent or put it in a log. Redeploy after saving the Vercel variable. [Stripe signing-secret instructions](https://docs.stripe.com/webhooks)
4. Trigger a test-mode `checkout.session.completed` event, for example with `stripe trigger checkout.session.completed` from a CLI logged into the same Stripe account, or complete a test-card checkout on the deployed app. In the destination's **Event deliveries**, open that event and confirm a delivery attempt with HTTP `200`. A generic CLI fixture can return `200` without matching a shop order; a deployed checkout is needed to verify order and stock behavior there. [Stripe test events](https://docs.stripe.com/webhooks#test-your-handler) · [Event-delivery status](https://docs.stripe.com/workbench/event-destinations#view-event-deliveries)

The repository diff remains uncommitted and unpushed. Hosted endpoint and environment-variable status remain unverified pending account access and a deployment containing this route.
