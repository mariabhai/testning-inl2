# Ticket 07 verification

Branch: `feat/07-guest-checkout`.

## Current result

The final integration run against port 3001 passed all 26 tests in six files.
Build and lint also passed with exit code 0. The successful run below supersedes
the initial missing-configuration failures. Shipping is restored to the shared
49 kr / 350 kr rule.

The developer reported their browser checks completed on 2026-11-30. This records
their manual sign-off separately from the scripted Chrome verification below;
no additional viewport or scenario details were supplied with that confirmation.

## Automated checks

Integration tests ran against `npm run dev -- --port 3001`, using
`TEST_BASE_URL=http://localhost:3001`. Vitest loaded environment variables through
the existing `loadEnv` configuration. No environment file contents were inspected.
Fixtures used unique `test-…` names and were removed afterward.

`npm test -- tests/orders.test.ts`:

```text
Test Files  1 passed (1)
     Tests  6 passed (6)
```

Coverage: complete guest confirmation and saved snapshot with null ownership;
server prices despite supplied prices and shipping; 349 kr + 49 kr = 398 kr;
free shipping at exactly 350 kr; Swedish phone and postcode formats; Swedish
field errors; invalid and unavailable product IDs; duplicate lines; invalid
quantities; rollback after the second item fails.

The rollback test uses a quantity of 2147483648 on its second test-owned product.
This positive integer passes input validation but exceeds the database integer
column's range. The item write fails, returns the save-error response, and leaves
neither the order nor the first item saved. No shared schema or shop data is changed.

The required deliberate break was also checked: the Route Handler's calculated
shipping was temporarily replaced with zero. The first order test failed with:

```text
- "shippingOre": 4900,
- "totalOre": 39800,
+ "shippingOre": 0,
+ "totalOre": 34900,
```

The original calculation was restored before the final suite.

`npm test` (complete suite):

```text
Test Files  1 failed | 5 passed (6)
     Tests  6 failed | 20 passed (26)
```

All six Orders tests pass in the complete run. The six failures are in
`tests/account.test.ts`: guest account page, incorrect password, designated
customer login/logout, successful registration, weak-password registration, and
profile greetings. The suite reports missing Supabase Auth configuration; related
requests return 500. The profile test explicitly reports:

```text
Set the database and Supabase Auth configuration before running the account tests.
```

This initial configuration failure was resolved by the successful rerun below.
No Account files were changed.

`npm run build`:

```text
✓ Compiled successfully in 1350ms
  Finished TypeScript in 1147ms
✓ Generating static pages using 9 workers (13/13) in 102ms
  Finalizing page optimization ...
```

The route output includes `ƒ /api/orders` and `○ /kassa`.

`npm run lint`:

```text
Checked 49 files in 29ms. No fixes applied.
```

`npx tsc --noEmit` also passed. Standards and specification reviews found no
material issues.

## Browser verification

A separate Chrome session was driven with a temporary script, using only its own
fixtures and fictional contact details. Checked: empty checkout and catalogue
link; unavailable line removed from persisted cart with Swedish notice; price
summary; invalid submission and linked field errors; successful guest order and
complete confirmation; cleared local storage and navigation count; empty checkout
after revisiting. Screenshots were visually inspected at 390 px and 1440 px;
confirmation also fits 320 px without horizontal overflow. Fixtures were cleaned
up afterward. This was scripted browser verification. The developer subsequently
reported their own browser checks completed, as recorded under Current result.

## Check by hand

1. Open `/kassa` with an empty cart: check the empty state and **Alla smaker**.
2. Add products, open `/kassa`, and check quantities, subtotal, shipping and total.
   Shipping is 49 kr below 350 kr and free from 350 kr.
3. Submit the empty form. Check Swedish errors by all six affected fields.
4. Enter fictional details, for example Alex Exempel, `alex@example.com`,
   `070 123 45 67`, Krispvägen 12, `123 45`, Smakstad. Submit the order.
5. Check the order number, products, quantities, shipping, total, and contact and
   delivery details. The navigation cart count must be zero. Revisit `/kassa`
   and check that it is empty.
6. Repeat at mobile and desktop widths. Keyboard-tab through the form and submit.
   Check visible focus and that the confirmation heading receives focus.
7. For unavailable products, use a test-owned product in the saved cart and delete
   only that fixture before opening checkout. Check its removal and the notice.

## Rerun after local Auth configuration

The user supplied the Auth configuration and requested another verification run.
No `.env` contents were read or printed. Confirmed that the Route Handler calls
`calculateShipping(subtotalOre)` and the shared rule charges 4900 öre below 35000
öre and zero at or above that threshold. The temporary mutation is absent.

The initial sandbox run could not access the network. The unrestricted default
URL on port 3000 served another project, so the final test run explicitly targeted
this project's development server on port 3001:

```text
TEST_BASE_URL=http://localhost:3001 npm test

Test Files  6 passed (6)
     Tests  26 passed (26)
  Duration  7.16s
```

This supersedes the earlier missing-configuration test result. All eight Account
tests and all six Orders tests now pass.

```text
npm run build

✓ Compiled successfully in 389ms
  Finished TypeScript in 722ms
✓ Generating static pages using 9 workers (13/13) in 119ms
  Finalizing page optimization ...
```

```text
npm run lint

Checked 49 files in 47ms. No fixes applied.
```

All three commands completed with exit code 0. No application code was changed
for this rerun.

## Final diff review

Reviewed the nine new Ticket 07 files against `main` at
`efd7849d183e754fa4eb2ca7ed8cdb7b3334b810`. Separate standards and specification
reviews found no material issues. Account checkout work remains in Ticket 08.
The prompt log contains all five user task prompts through commit/PR approval,
including the approval and verification rerun request, with no credentials logged.
Only documentation changed after the successful test, build and lint run.
Commit and PR text were reviewed and explicitly approved by the developer after
the review. That approval authorizes committing, pushing and opening the PR;
merging still requires separate explicit approval and teammate review.
