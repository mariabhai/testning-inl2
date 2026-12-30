# Ticket 08 verification

Branch: `feat/08-signed-in-checkout`.

## Implementation and agreements

Checkout reads the current verified user and that user's profile in its Server
Component through the existing Account helpers `getCurrentUser()` and
`getCustomerProfile(userId)`. No profile lookup endpoint or database schema change
was introduced. Existing phone/postcode validation remains aligned with Account:
Swedish `0`, `+46`, `0046`, common spaces/hyphens, and five-digit postcodes with an
optional space after the third digit. Account's helpers and registration code
were not changed. The developer approved the Account-owned login form/page edits.

The guest login link uses `/konto?returnTo=/kassa`. Account accepts only this exact
checkout return path, otherwise retaining `/konto`. The login form still uses
`POST /api/auth/login` and the established session cookies. Already-signed-in
customers following the checkout login link return directly to checkout.

The browser stores the contact draft under `knas-och-krisp-checkout-draft` in
session storage when the guest chooses **Logga in**. Restoring that full draft
preserves deliberate empty fields ahead of profile defaults; verified account
email always overrides the draft email. Successful submission removes the draft
and clears the cart. Submission errors retain form state and cart state, apart
from unavailable lines identified by the order response.

## Focused integration tests

The tests run against the development server on port 3001. Vitest's existing
`loadEnv` configuration supplies the environment without exposing or inspecting
`.env` contents. The designated account is used only for login; its profile is
never changed. Additional profile/account fixtures use unique `test-…` names and
are removed in `afterAll`, along with the test-owned orders, product and category.

```text
TEST_BASE_URL=http://localhost:3001 npm test -- tests/signed-in-orders.test.ts

Test Files  1 passed (1)
     Tests  5 passed (5)
```

The five tests verify:

- Signed-in `POST /api/orders` returns `201`, records the verified owner and uses
  verified account email despite a supplied different email and user ID.
- A guest order with the designated account email returns `201` but has null
  ownership.
- Signed-in checkout without a profile supplies the verified email and accepts
  manually entered delivery details, without requiring an email in the request.
- A test-owned profile supplies checkout defaults only for the verified user;
  another user ID in the query has no effect. Per-order delivery changes do not
  change the profile, and subsequent profile changes leave the order snapshot
  unchanged.
- Invalid delivery input and an unavailable product return `400` and create no
  order. The unavailable response identifies the removed product ID.

`npx tsc --noEmit` passed during implementation.

## Red/green and deliberate break

The first integration test failed against the guest-only implementation because
it returned the submitted email rather than the verified account email. It
passed after the Route Handler used `getCurrentUser()`. The profile-free checkout
page check likewise failed before the Server Component supplied the verified
email, and passed afterward.

The completed implementation was then deliberately broken: the order insert
used null ownership instead of the verified customer's ID. The ownership test
failed on the persisted `user_id` assertion (received null). The temporary edit
was restored to `${customer?.id ?? null}` and all five focused tests passed again.
No database schema or shop-owned data was changed for the mutation check.

## Browser checklist

Use fictional contact and delivery details only.

1. Signed out, add a product and open `/kassa`. Verify the exact guest sign-in
   message, enter some details and deliberately leave one delivery field blank.
2. Choose **Logga in**, sign in, and verify return to `/kassa`. The cart and entered
   details, including the blank field, remain; email is the verified account email
   and cannot be edited.
3. Submit the incomplete form. Verify Swedish field errors and preserved cart and
   details. Correct the field and submit successfully. Verify the order snapshot,
   cleared cart, and cleared checkout draft.
4. Open checkout afresh while signed in with a test-owned profile. Verify name,
   phone and delivery defaults. Change delivery details for one order. Confirm the
   saved profile is unchanged. Check that later changes to that test-owned profile
   do not change the existing order.
5. Sign in with the designated profile-free account and open checkout afresh.
   Verify email is present and delivery fields can be entered manually.
6. Remove a test-owned product after checkout has loaded, then submit. Verify the
   response removes its line and preserves remaining cart lines and entered form
   details. Never delete a shop-owned product for this check.
7. Check keyboard focus, mobile and desktop layout, and confirmation at 320px.

## Browser verification results

A separate Chrome session exercised the real login form and checkout against port
3001, using only two test-owned accounts, one test-owned profile and test-owned
products. All fixtures were removed afterward. Checks passed for:

- Exact guest login message and login returning to checkout.
- Cart plus edited and intentionally empty entries surviving login, while the
  verified account email replaces the guest draft email and remains read-only.
- Swedish validation errors preserving cart and entered details.
- A test-owned product deleted after checkout loads: submission removes only its
  unavailable line and keeps the remaining cart and form entries.
- Successful signed-in confirmation, correct saved ownership/email/delivery
  snapshot, unchanged profile, cleared cart and cleared draft.
- A fresh checkout using saved profile defaults after the previous success.
- A profile-free test customer entering details manually and successfully ordering.
- Mobile and desktop layouts and no horizontal overflow at 320px.

Screenshots at 390px and 1440px, plus profile checkout at 320px, were visually
inspected against the existing design. This was scripted browser verification.
No real credentials were captured in screenshots or logs.

### Developer manual verification — 2026-12-01

The developer confirmed that signing in from checkout returns to checkout with
the cart and delivery details preserved. This records manual verification of
that resume flow; other checklist items are not marked manually verified by
this confirmation.

## Final checks

```text
TEST_BASE_URL=http://localhost:3001 npm test

Test Files  7 passed (7)
     Tests  31 passed (31)
  Duration  9.92s
```

```text
npm run build

✓ Compiled successfully in 516ms
  Finished TypeScript in 984ms
✓ Generating static pages using 9 workers (13/13) in 109ms
  Finalizing page optimization ...
```

The build lists `/kassa` as dynamic because it now reads the current verified
session and profile. `/api/orders` remains a Route Handler.

```text
npm run lint

Checked 50 files in 14ms. No fixes applied.
```

All three commands completed with exit code 0. No `.env` contents were read or
printed. The intentional null-owner mutation is restored to the verified user ID.

## Standards

No material violations against AGENTS.md. Server identity/profile lookup,
parameterized SQL, Server Component pages, approved Account changes and isolated
test-fixture cleanup follow the documented rules. No heuristic smells warrant
additional abstraction at the required student level.

## Spec

No material specification gaps or scope creep. Verified ownership/email, guest
ownership, profile defaults, login resume preserving blank fields, independent
order snapshots and submission-error preservation match Ticket 08. The developer's
manual confirmation of login resume and preserved cart/delivery details is
recorded separately from the automated evidence above.

Review summary: 0 standards findings and 0 specification findings. Review baseline
was `main` at `43494b4f75a7b2c479a2153e7035a7b559272448`, including the new
integration test and this verification record. No commit or push was performed.

## Final approval preparation — 2026-12-01

A final review covered all nine changed/new files against the same `main`
baseline, including the full integration test and updated manual verification
record. Standards: 0 material findings. Specification: 0 material findings or
scope creep. The manual confirmation covers checkout login resume with preserved
cart and delivery details; the other browser evidence remains scripted.

Application and test code have not changed since the successful 31-test run,
build and lint. Whitespace checks pass. The Ticket 08 prompt section includes all
four user prompts through this final review request, without credentials.

Prepared commit/PR title: `Ticket 08: Resume checkout and order while signed in`.
The prepared PR description includes the behavior, verification and manual review
instructions. Commit, push and PR creation await explicit developer approval.

## Publication approval

The developer explicitly authorized committing and pushing Ticket 08 and creating
the pull request with the summary, verification results, local setup and manual
testing instructions. Merging is not authorized. Application and test code remain
unchanged since the passing checks recorded above.
