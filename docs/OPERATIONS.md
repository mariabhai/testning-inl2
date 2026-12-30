# Operational notes

[Back to README](../README.md)

These notes complement the normal fresh-project setup. They preserve the existing database rollout and troubleshooting instructions for maintainers. Always obtain team approval before changing shared services, databases or deployments.

## Existing database upgrades

Do not rerun the fresh `db/setup.sql` against an existing database. Compare its schema with [ER.md](ER.md), review which changes are missing and apply only the relevant approved updates in dependency order.

- Missing profiles: [Ticket 05 database update](ER.md#ticket-05-database-update).
- Missing product details: [Stage 2 product data update](ER.md#stage-2-product-data-update).
- Initial five-flavour catalogue: [Stage 2 assortment update](ER.md#stage-2-assortment-update).
- Missing stock and order status: [payment and stock update](../db/updates/24-stock-and-order-status.sql).
- Missing email tracking: [confirmation email update](ER.md#stage-2-confirmation-email-update), then [SQL update](../db/updates/33-order-confirmation-email.sql).
- Missing admin tables: [admin panel update](ER.md#stage-2-admin-panel-update), starting with [admins](../db/updates/36-admins.sql) before running code that checks the table on signed-in account visits.
- Missing purchasing tables and financial order-line costs: follow the admin panel update and the rollout below.

## Financial overview rollout

1. Confirm with Orders that [admin database update 2](../db/updates/37-admin-purchases.sql) has been applied. Check for order lines without a product:

   ```sql
   select count(*) from public.order_items where product_id is null;
   ```

   If any exist, stop and agree with Orders on how to resolve the missing links before deployment.
2. Obtain approval for the target database. Apply [admin database update 3](../db/updates/39-order-item-costs.sql) before deploying the financial overview code. The transaction backfills the cost from each linked product and stops if a link is missing. Its insert trigger allows the previous checkout version to keep writing order lines during the rollout or rollback. Existing payment sessions can still complete.
3. Deploy and smoke-test payment start, payment confirmation and `/admin` using a test order. If an app rollback is necessary, keep the schema and trigger so historical snapshots survive.
4. When all checkout instances run the new code and the rollback window has closed, review and approve removal of the temporary trigger and function. Drop the trigger `capture_order_item_cost` on `public.order_items` first, then drop `public.capture_order_item_cost()`. Keep the cost column. Do not execute this cleanup automatically.

## Integration failure tests

Use dedicated test resources, not production. Keep the development server running and the integration suite pointing to the same test database and search index. Use `SUPPLIER_ORDER_EMAIL=delivered@resend.dev` in both environments.

### Stripe event replay

Complete a test checkout and confirm the order becomes paid, stock is reduced once and Resend accepts one initial confirmation. Replay the same Stripe event for the test webhook and confirm there is no duplicate stock reduction or initial email. Check that invalid webhook signatures receive HTTP 400. The order's confirmation send timestamp records when Resend accepted the message, not inbox delivery.

### Algolia failure and recovery

Use an invalid key in a dedicated local test server process. Verify that search displays its fallback message at `/sok` while the rest of the storefront remains usable. A failed stock sync after payment must not invalidate the payment; the server logs `Product stock sync failed`.

Restore the key and run `npm run search:index` after catalogue changes or failed stock synchronisation. Do not reindex while integration tests run, because temporary test products may appear in the index. Algolia may take a few minutes to reflect a change. The database remains the source of truth.

### Resend rejection

Start the local development server with `RESEND_API_KEY` overridden to an invalid value for that process. In another terminal, set `TEST_RESEND_FAILURE=1` and run:

```bash
npm test -- tests/stripe-webhook.test.ts
```

Verify the payment remains paid, the send timestamp stays empty and the server logs the failure. Restart the dev server with the configured key for the normal test run.

For supplier email failure, run the same invalid-key server and set `TEST_RESEND_FAILURE=1` in the test terminal, then run:

```bash
npm test -- tests/admin-purchases.test.ts
```

Confirm the purchase remains in **Senaste inköp** and **Lager** reports the email failure. Restore the valid key after the test. For a live demo inbox, use the Resend account email with the test sender or an eligible inbox with a verified sender.

In PowerShell, a process environment variable can be set using `$env:TEST_RESEND_FAILURE = '1'` and cleared using `Remove-Item Env:TEST_RESEND_FAILURE`. In Bash, use `export TEST_RESEND_FAILURE=1` and `unset TEST_RESEND_FAILURE`.

## Deployment safeguards

- Configure Vercel build/runtime environment variables for Production and Preview if used. Use the database transaction pooler and service configuration for the intended environment.
- Use different Stripe signing secrets for local CLI forwarding and deployed endpoints. Keep all service keys on the server except the public Stripe publishable key.
- Keep test accounts and credentials separate from production data. Coordinate indexing when the local app and deployed app share a database and index; prefer isolated test resources.
- Review a preview deployment before releasing production. Verify **Alla smaker** loads real catalogue data, then smoke-test checkout and account access with fictional information.
- On Windows, use an LF checkout if Biome reports formatting errors caused by CRLF conversion.
