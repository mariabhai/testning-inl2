# ER: Knas och Krisp

```mermaid
erDiagram
    categories ||..o{ products : contains
    auth_users |o..o{ orders : places
    auth_users ||--o| profiles : has
    orders ||..|{ order_items : contains
    products |o..o{ order_items : appears_in
    auth_users ||--o| admins : is
    suppliers ||..o{ purchases : delivers
    products ||..o{ purchases : restocks

    categories {
        bigint id PK
        text slug UK
        text name UK
        text description
    }

    products {
        bigint id PK
        bigint category_id FK
        text slug UK
        text name
        text description
        text ingredients
        text taste_profile
        smallint rating_stars
        integer review_count
        text image_path
        integer price_ore
        integer stock
        integer cost_ore "Purchase price per bag"
    }

    auth_users["auth.users (Supabase Auth)"] {
        uuid id PK
        text email
    }

    profiles {
        uuid user_id PK,FK
        text first_name
        text last_name
        text phone
        text street_address
        text postal_code
        text city
    }

    orders {
        bigint id PK "Order number"
        uuid user_id FK "Nullable for guests"
        text contact_name
        text contact_email
        text contact_phone
        text street_address
        text postal_code
        text city
        integer shipping_ore
        timestamptz created_at
        text status "pending, paid or cancelled"
        text stripe_session_id UK "Nullable"
        timestamptz confirmation_email_sent_at "Nullable"
    }

    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK "Nullable after product deletion"
        text product_name
        integer unit_price_ore
        integer unit_cost_ore "Purchase price at payment start"
        integer quantity
    }

    admins {
        uuid user_id PK,FK
    }

    suppliers {
        bigint id PK
        text name UK
    }

    purchases {
        bigint id PK
        bigint supplier_id FK
        bigint product_id FK
        integer quantity
        integer unit_cost_ore
        timestamptz created_at
    }
```

- `auth.users` is managed by Supabase Auth. The diagram shows only the identity columns the shop needs.
- Seed the five categories agreed in the PRD. Each product requires a category. Deleting a category with products is restricted.
- Generate numeric IDs with Postgres identity columns. The generated order ID is the customer-facing order number.
- Represent all PostgreSQL `bigint` identifiers as decimal strings in TypeScript and JSON.
- All shop columns are required except `orders.user_id`, `orders.stripe_session_id`, `orders.confirmation_email_sent_at` and `order_items.product_id`.
- Store each product's ingredient list as display text in `ingredients` and its own tasting notes in `taste_profile`. The existing `description` remains the product description.
- `products.rating_stars` is a preset whole number from 1 through 5, and `products.review_count` is a preset positive integer. Cards and product details read the same values. There are no customer review rows.
- `products.price_ore`, `order_items.unit_price_ore`, and `orders.shipping_ore` are nonnegative integer amounts in öre. Quantity is a positive integer.
- Checkout creates the order and at least one order item in one transaction. Any write failure rolls back the full order.
- Checkout requires at least one item, a distinct valid product ID that exists for every item, and a positive integer quantity. Invalid input, including duplicate IDs, creates no order or order items.
- `order_items` has a composite `UNIQUE (order_id, product_id)` constraint. Product IDs set to null by product deletion may occur on multiple historical lines of the same order.
- Save the product name and unit price on each order line and the shipping charge on the order. The original total is the sum of line amounts plus that saved shipping charge.
- Guest orders always have a null `orders.user_id`, even when the contact email matches an account. Signed-in orders use the verified server-side user ID. Order history filters by that ID. `contact_email` is only a contact field.
- A guest order's confirmation is read only with its access cookie, the HMAC-SHA256 of `orders.stripe_session_id` with the server-only `GUEST_ORDER_SECRET`. The server computes it again on each read, so no token is stored.
- Deleting an Auth user sets `orders.user_id` to null.
- Each Auth user can have one profile. Older users may have none. Deleting an Auth user cascades to their profile.
- Supabase Auth stores the email and handles passwords. The profile has no email or password field.
- The server reads a profile only for the current verified user ID. Profiles have RLS enabled and no browser policies.
- The order's stored contact and delivery fields are independent of the profile, and profile defaults never change saved order records.
- Deleting a product sets `order_items.product_id` to null.
- Deleting an order deletes its order lines.
- Set `orders.created_at` on the server. Index orders by user ID and creation time for history, and index the other shop foreign keys used for lookups or delete rules. Order history and the admin order list read one page at a time, newest first by `created_at` and then by `id`, so every order lands on exactly one page.
- Supabase Auth manages sessions. Verify the current user on the server before assigning order ownership or reading account orders. See [Supabase Auth](https://supabase.com/docs/reference/javascript/auth-getuser).
- Enable row-level security on every shop table with no browser policies. The app uses server-side database access. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
- The browser cart holds product IDs and quantities in local storage. Signing out empties it. There is no cart table.
- Featured and related selections are reads from `products`. Featured selections draw distinct products from the assortment. Related selections exclude the current product, use `category_id` for priority, and fill remaining spaces from other categories.
- Shipping and freshness copy is shared. The existing shipping rule still calculates cart and checkout prices, and orders still store the shipping amount charged for that order.
- Use fictional customer information in prototype and test data.
- `products.stock` is a nonnegative integer number of bags. Seed 25 bags per flavour and 3 for Kakaokrisp. The eleven Stage 2 flavours also start with 25 each.
- `orders.status` is checked to `pending`, `paid` or `cancelled` and defaults to `pending`. Orders from before Stage 2 are set to `paid`.
- `orders.stripe_session_id` is unique. It is null for orders from before Stage 2 and for an order whose Stripe session could not be created.
- Available bags of a product are its `stock` minus the quantities on order lines of `pending` orders. Payment start locks the product rows, checks available bags, and commits the `pending` order and its lines in one transaction.
- Only `pending` orders change status. The Stripe webhook changes a `pending` order to `paid` and lowers `stock` by each line's quantity in one transaction. Stock never falls below zero, and an order that is already `paid` is left unchanged, so a repeated event has no effect. It marks the order `paid` only when the session's payment status is paid, its currency is SEK and its amount equals the order's lines plus `shipping_ore`. Otherwise the order stays `pending` until its session expires.
- An expired Stripe session changes a `pending` order to `cancelled`, which releases its bags. Payment start also cancels its own order when Stripe can't be reached. `paid` and `cancelled` are final.
- A flavour is sold out when its available bags are 0. The storefront reads this from the database and never from search.
- Algolia holds a search copy of each product, not a table: `objectID` is the product ID, with name, slug, category name, description, ingredients, taste profile, price and stock. The database stays the source of truth for price and stock, and search results are shown from current database rows. A record with no matching product row is skipped.
- The indexing command replaces the whole index with the current products. `syncProductStock` saves full records for the given product IDs after the webhook's transaction has committed, never inside it.
- Products without their own photo set `image_path` to the shared placeholder image. A photo later replaces only that value.
- `orders.confirmation_email_sent_at` is null until a confirmation email is sent. It is set on the server to the time of each successful send, automatic or again, and left unchanged when sending fails. Sending again is refused while it is less than one minute old.
- The confirmation email goes to the order's `contact_email` and lists the saved order lines and shipping charge, never current prices or an address from the browser.
- `admins` holds one row per admin, keyed by the Auth user ID. Rows are added by hand in the SQL editor, never by the app. Deleting an Auth user cascades to their admin row. A user without a row is a customer.
- `suppliers.name` is unique. Seed three fictional suppliers. The app never creates, changes or deletes suppliers.
- `products.cost_ore`, `order_items.unit_cost_ore` and `purchases.unit_cost_ore` are nonnegative integer amounts in öre. Seed `cost_ore` at 40 % of the price, rounded to whole kronor: `2000` for `4900` and `2200` for `5500`.
- Payment start saves each line's `unit_cost_ore` from its product's `cost_ore`, as it saves `unit_price_ore`. Gross profit is the sum of `(unit_price_ore − unit_cost_ore) × quantity` over the lines of `paid` orders, without shipping. Revenue is the total of `paid` orders, lines plus shipping.
- `purchases.quantity` is checked to a whole number from 1 through 1000. A purchase saves its product's current `cost_ore` as `unit_cost_ore`, and `created_at` is set on the server. Index purchases by creation time for **Senaste inköp**.
- Deleting a supplier or a product that has purchases is restricted, so purchase history is never lost.
- A purchase is saved and raises `products.stock` by its quantity in one transaction. It is the only write that raises stock. `syncProductStock` runs after the commit, never inside it.

## Ticket 05 database update

Use [setup.sql](../db/setup.sql) for a fresh database. For the existing shared database, review and obtain approval for the [profiles update](../db/updates/05-customer-profiles.sql) before running it. Check that `public.profiles` is absent, run only the additive update in one transaction, and verify afterward that the table has RLS enabled with no policies. If the table already exists, inspect its schema before proceeding. The update adds an empty table and does not seed profiles, alter Auth accounts, or change products or orders.

Apply the approved update before deploying the Ticket 05 greeting. Coordinate the database rollout with Products & Cart, and coordinate profile defaults, preservation of checkout entries, and shared phone/postcode validation with Orders.

## Stage 2 product data update

Include the product fields and [P7 product content](PRD.md#product-content-for-p7) in the fresh setup. For the existing shared database, review the [product details update](../db/updates/13-product-details.sql) before running it. It runs in one transaction and stops without changes if any product lacks content. Backfill the existing products with their own content by slug before enforcing the required fields, then verify the rating and count constraints and deploy the pages that read the new fields.

Preserve existing product IDs, prices and category assignments. The update leaves order snapshots and account data intact and keeps RLS enabled on `products` with no browser policies. Update test fixtures that insert products so each test-owned product has the required fields.

## Stage 2 payment and stock update

Add `products.stock`, `orders.status` and `orders.stripe_session_id` to the fresh setup, with the seeded stock values above. For the existing shared database, review and obtain approval for an additive update in `db/updates/` before running it. In one transaction it adds `stock` and backfills the seeded values by slug, adds `status` with existing orders set to `paid` and then defaults new orders to `pending`, and adds the unique, nullable `stripe_session_id`. It keeps RLS enabled with no browser policies and leaves existing prices, order lines and accounts unchanged.

Apply the approved update before deploying payment start or the webhook. Coordinate the rollout with Orders and Account, and update test fixtures that insert products or orders so they satisfy the new columns.

## Stage 2 assortment update

Add the eleven [P14 flavours](PRD.md#product-content-for-p14) to the fresh setup, for 16 products in total. For the existing shared database, review and obtain approval for an additive update in `db/updates/` before running it. In one transaction it inserts each new flavour by slug with its category, content, `4900` öre price and 25 bags, and skips any slug that already exists. It leaves the five current products, their IDs, prices and stock, and all orders and accounts unchanged, and keeps RLS enabled with no browser policies. Once search exists (P12), run the indexing command after any assortment update so search holds every flavour.

## Stage 2 confirmation email update

Add `orders.confirmation_email_sent_at` to the fresh setup. For the existing shared database, review and obtain approval for an additive update in `db/updates/` before running it. In one transaction it adds the nullable `timestamptz` column with no default, so existing orders stay null. It leaves order statuses, lines, stock and accounts unchanged and keeps RLS enabled with no browser policies.

Apply the approved update before deploying the confirmation email. Coordinate the rollout with Orders, since the webhook calls `sendOrderConfirmation`.

## Stage 2 admin panel update

Add `admins`, `suppliers` with the three seeded suppliers, `purchases`, `products.cost_ore` and `order_items.unit_cost_ore` to the fresh setup. For the existing shared database, review and obtain approval for three additive updates in `db/updates/` before running each. Each runs in one transaction, keeps RLS enabled with no browser policies, and leaves prices, stock, order statuses and accounts unchanged.

1. Before the first admin page: create the empty `admins` table.
2. Before purchases: create `suppliers` and seed them, create `purchases`, and add `products.cost_ore`, filled at 40 % of each product's price in whole kronor before it is made required. Account agrees on it with Products & Cart, since it changes `products`.
3. Together with the change to payment start: add `order_items.unit_cost_ore`, fill it from each line's product's `cost_ore` before making it required, and stop without changes if any order line has no product. Deploy it with the payment-start change, since payment start must save the column once it is required. Account agrees on it with Orders.

Update test fixtures that insert products or order lines so they satisfy the new columns.

## Stage 2 improvements

The Stage 2 improvements need no database update. Available bags, **Fåtal kvar!** and the cart warnings are read from `products.stock` and `pending` order lines, the pages in the catalogue and order lists are read with `limit` and `offset`, and the webhook's payment check compares the session with the saved order. Product and order rows, and test fixtures, stay as they are.

## Final review

The final review needs no database update. The guest order access cookie is computed from `orders.stripe_session_id`, and the stricter checks on login, registration, `page` and the cart lookup only reject input and write nothing. Product and order rows, and test fixtures, stay as they are.
