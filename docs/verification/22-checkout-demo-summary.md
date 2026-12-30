# Ticket 22 verification

Branch: `feat/22-checkout-demo-summary`.

## Implementation

Checkout and successful confirmation share a small `DemoNotice` component. It
shows **Detta är en demobutik. Alla fakturor går till vår lärare Sibars AB.**,
followed by the existing no-payment statement and fictional-details instruction.
The developer-supplied `public/icons/swish.svg` is rendered decoratively with an
empty alt attribute and `aria-hidden="true"`; it is not a payment control.
The supplied artwork paths and colours are preserved. Following visual feedback,
the SVG canvas is tightened around the artwork and the image displays at 120px
wide with automatic height and `object-fit: contain`. The current responsive
notice styling is documented under Compact notice follow-up below. The initial loading content includes the same notice, so
`GET /kassa` exposes the demo instructions before browser cart hydration.

Checkout-only styles provide a 32px gap around the summary on narrow screens and
separate the two desktop columns by 32px, with the summary inset from the edge.
The existing DOM sequence keeps contact/delivery before **Ditt kap**, then the
submit button. Product text can shrink and wrap inside flex rows. No global
heading or navigation styles were changed; spacing leaves room around the
existing heading area without introducing an unrelated underline treatment.

No Route Handler, order validation, database schema, dependencies or Account-owned
files were changed. Existing order API regression tests are reused.

## Focused integration test

`tests/checkout-demo.test.ts` fetches the real `/kassa` URL and checks status 200,
the initial Kassa heading and all required demo instructions. It creates no rows.
The existing Vitest `loadEnv` configuration supplies environment variables;
no `.env` contents were read or printed.

```text
TEST_BASE_URL=http://localhost:3001 npm test -- tests/checkout-demo.test.ts

Test Files  1 passed (1)
     Tests  1 passed (1)
```

The initial test failed before implementation because the initial page lacked the
required Sibars notice. After the shared notice was added, the test passed.

## Deliberate failure and restoration

The completed notice was temporarily changed from **Sibars AB.** to
**Testfirma AB.**. The integration test failed on its required-text assertion:

```text
Intentional notice mutation exit: 1
Test Files  1 failed (1)
     Tests  1 failed (1)
```

The original component was restored in a `finally` block and the same test passed
again (1 file, 1 test; duration 197ms). The temporary notice change is absent.

`npx tsc --noEmit` passed. Targeted Biome checks passed after formatting the new
component. The parent records final suite, build, lint and browser results below.

## Manual browser checklist

Use fictional customer information and only test-owned rows for any database
checks.

1. Add products and open `/kassa`. Check the exact Sibars wording, decorative
   icon, no-payment statement and fictional-details instruction.
2. At 320px, 390px and intermediate widths, verify that contact/delivery appears
   before **Ditt kap**, which appears before the submit button. Check spacing,
   wrapping and no horizontal overflow. Check the two-column spacing on desktop.
3. Submit invalid delivery details. Check the existing Swedish field errors and
   that both the form and demo notice stay visible. The order API regression
   tests verify rejected input creates no order.
4. Correct the details and submit successfully. Verify the confirmation includes
   the same notice and decorative icon, plus the order summary and saved details.
5. Recheck the confirmation at a narrow width and confirm that the cart cleared.

Browser automation and human manual sign-off should be recorded separately.

## Browser verification results

A separate Chrome session exercised checkout and confirmation using a temporary
script and unique test-owned category, product and order rows. The product fixture
supplied the four required Stage 2 fields already present in the shared database;
no schema or shop-owned rows were changed. All script fixtures were removed.

Checks passed at 320px, 390px, 768px, 1024px and 1440px:

- Checkout shows the exact Sibars sentence, decorative logo, no-payment statement
  and fictional-details instruction.
- Below 1024px, summary follows contact/delivery and precedes submit. At desktop
  widths the columns do not overlap. No checked width has horizontal overflow.
- An invalid postcode shows the Swedish field error, keeps form and demo notice
  visible, retains the entered address, and creates no test-owned order.
- Correcting the postcode saves the order. Confirmation shows the same notice,
  decorative icon and complete price summary.

Checkout screenshots at 320px and 1440px and confirmation at 390px were visually
inspected. This is scripted browser verification plus visual inspection; developer
manual sign-off has not been supplied for Ticket 22.

## Final command results

```text
TEST_BASE_URL=http://localhost:3001 npm test

Test Files  7 failed | 2 passed (9)
     Tests  1 failed | 10 passed | 25 skipped (36)
  Duration  7.13s
```

The new checkout-demo test passes. The full suite fails during existing product
fixture creation because the shared database now requires `ingredients`,
`taste_profile`, `rating_stars` and `review_count`, while the repository's existing
fixtures omit them. The reported first error is:

```text
null value in column "ingredients" of relation "products" violates not-null constraint
```

Affected files: `tests/cart.test.ts`, `tests/catalogue.test.ts`,
`tests/guide.test.ts`, `tests/product.test.ts`, `tests/orders.test.ts`,
`tests/signed-in-orders.test.ts` and the order-history test in
`tests/account.test.ts`. The two order API regression suites therefore did not
execute their test cases. The full-suite exit code is 1.

The developer has been asked whether to approve fixture updates, including
Products/Cart and Account-owned files as required by AGENTS.md. Those fixtures
have not been modified without approval. No schema defaults or constraints were
changed to bypass the mismatch. Full regression verification remains blocked.

```text
npm run build

✓ Compiled successfully in 696ms
  Finished TypeScript in 1341ms
✓ Generating static pages using 9 workers (14/14) in 126ms
  Finalizing page optimization ...
```

```text
npm run lint

Checked 59 files in 45ms. No fixes applied.
```

Build and lint completed with exit code 0. No `.env` contents were read or printed.

## Standards

No actionable violations found in the Ticket 22 changes. The small shared notice,
existing client boundary, URL-based test and isolated browser fixtures follow the
project rules. No code smells warrant changes. Existing fixture failures are a
verification blocker, not a standards defect introduced by this diff.

## Spec

No material specification findings. Exact demo wording and instructions appear in
checkout and confirmation, with a decorative icon and responsive summary order.
Validation and order creation remain unchanged. Completion remains pending full
regression verification and developer manual sign-off.

Review summary: 0 standards findings and 0 specification findings, against `main`
at `b22bdf30c961c551b5284cfb48b618b64b1dbf46`. No commit or push was performed.


## Supplied Swish asset follow-up

Replaced the drawn icon in the shared notice with the developer's supplied
`public/icons/swish.svg`. Checkout, initial page content and confirmation all use
that same image. The page integration test also checks the asset source, empty
alt attribute and decorative `aria-hidden` attribute.

Relevant checks rerun:

```text
TEST_BASE_URL=http://localhost:3001 npm test -- tests/checkout-demo.test.ts tests/orders.test.ts tests/signed-in-orders.test.ts

Test Files  2 failed | 1 passed (3)
     Tests  1 passed | 11 skipped (12)
```

The checkout page test passes. Both existing order suites still fail fixture
setup on the missing required `ingredients` value, as described above; their
11 cases are skipped. No existing regression fixtures or schema were modified.

```text
npm run build

✓ Compiled successfully in 629ms
  Finished TypeScript in 763ms
✓ Generating static pages using 9 workers (14/14) in 141ms
```

```text
npm run lint

Checked 59 files in 47ms. No fixes applied.
```

Build and lint exit codes are 0. Browser checks were rerun with the actual asset
in checkout and successful confirmation: it loads, is decorative, and its rendered
width/height ratio matches its natural ratio within 0.01 at 320px, 390px, 768px,
1024px and 1440px. The SVG artwork is not stretched or cropped. Summary ordering,
no horizontal overflow, invalid-delivery notice/form retention with no order,
and successful confirmation checks also pass. Updated mobile checkout and
confirmation screenshots were visually inspected. All browser fixtures were
removed. No `.env` contents were read or printed; no commit or push was performed.


## Compact notice follow-up

The developer requested a larger visible logo, compact supporting text and balanced
responsive spacing in both checkout and confirmation. Browser SVG measurements
found the original viewBox to be 750.906×263.7405 with artwork bounds approximately
577.620×175.827 at (0, 0), in addition to the declared 1200×800 outer dimensions.
This whitespace made the previous logo appear substantially smaller than its box.

Only the SVG root canvas was changed: width 582, height 180 and viewBox
`-2 -2 582 180`, leaving a small safe margin around the measured artwork. All
paths, gradients, colours and lettering remain unchanged. The image now renders
at 120px wide with automatic proportional height, empty alt text and
`aria-hidden="true"`.

The shared notice uses the existing 14px/22px supporting-text treatment. It has
16px padding, a 12px gap and a stacked layout below 640px. From 640px it uses a
120px logo column, vertically centred text, a 20px gap and 16px/20px padding.
Confirmation paragraph styles explicitly inherit the notice's line height so
both states have identical typography. Required wording is unchanged.

Browser checks passed for checkout and confirmation at 320px, 390px, 768px,
1024px and 1440px. Checks assert 120px logo width, rendered/natural aspect-ratio
agreement, 14px/22px text in both states, stacking below 640px and no horizontal
overflow. Mobile, tablet and desktop screenshots were visually inspected.
Invalid-delivery checks still preserve the form/notice and save no order; the
successful confirmation retains the required wording and decorative logo.
All temporary browser test rows were removed.

```text
TEST_BASE_URL=http://localhost:3001 npm test -- tests/checkout-demo.test.ts

Test Files  1 passed (1)
     Tests  1 passed (1)
```

```text
npm run build

✓ Compiled successfully in 514ms
  Finished TypeScript in 752ms
✓ Generating static pages using 9 workers (14/14) in 146ms
```

```text
npm run lint

Checked 59 files in 47ms. No fixes applied.
```

All three checks exit 0. No API or regression-fixture code changed. The previously
recorded full-suite fixture/schema blocker remains unresolved. No commit or push
was performed.

## Commit and push approval

The developer explicitly approved committing and pushing Ticket 22 after reviewing
the proposed message and PR description, including the known fixture/schema
regression blocker. PR creation/update and merging have not been approved by this
instruction. No application or test code changed after the latest checks above.

## Main synchronization and conflict resolution

The developer approved incorporating fetched `origin/main` at `ed456c7` into the
Ticket 22 branch, resolving the conflict and running checks. The local merge was
started with `--no-commit --no-ff`; the verification below was completed before
the later commit and rejected push described under Subsequent outcome.

The only conflict was in `app/kassa/Checkout.tsx`, where Ticket 22 changed the demo
notice and main changed the adjacent confirmation button destination. Resolution
keeps `<DemoNotice />` followed by the **Fortsätt upptäcka** link to `/produkter`.
Main's confirmation back link and empty-cart catalogue link also keep `/produkter`.
The shared notice, asset and spacing remain intact, and all incoming navigation,
footer, product and fixture changes from main are preserved. Git reports no
remaining unmerged entries. Existing prompt-log edits were retained without
stashing or discarding them.

The newer fixture updates resolve the previously recorded schema blocker. This
successful full run supersedes the earlier failing regression results:

```text
TEST_BASE_URL=http://localhost:3001 npm test

Test Files  11 passed (11)
     Tests  51 passed (51)
  Duration  10.21s
```

```text
npm run build

✓ Compiled successfully in 1038ms
  Finished TypeScript in 1484ms
✓ Generating static pages using 9 workers (16/16) in 169ms
```

```text
npm run lint

Checked 71 files in 53ms. No fixes applied.
```

All three commands completed with exit code 0. No `.env` contents were read or
printed. The dev server was restarted to remove stale pre-merge global styles,
and browser verification was repeated with its cache disabled. No additional
source changes were needed for that restart.

Chrome checks passed at 320px, 390px, 768px, 1024px and 1440px for notice text,
decorative/proportional logo, consistent typography, responsive summary order and
no overflow in checkout/confirmation. Invalid delivery keeps the form and notice
visible and creates no order. Confirmation and empty-checkout catalogue links all
point to `/produkter`. New main header/footer styling and mobile/desktop screenshots
were visually inspected; all temporary browser fixtures were removed.

### Subsequent outcome

The developer subsequently approved committing and pushing the verified local
resolution. Local merge commit `a7defd8` was created, but the push was rejected
because the remote branch had advanced to `95498ec`. A fresh GitHub read then
confirmed PR #24 had already been merged elsewhere as `c06b92e`. This agent did
not merge the PR and did not force-push.

Ticket 22's checkout code, notice, styles, SVG and page test match `origin/main`.
The local feature branch and unpushed commit remain preserved. The missing prompt
entries and this verification section were carried onto main as uncommitted
documentation, then moved onto `chore/22-missing-documentation` for review.

The 51-test/build/lint and browser results above describe the earlier local
combination with `ed456c7`; they are historical verification evidence, not a new
run against the later `c06b92e` main. No tests were rerun for this documentation-only
preparation, and no new commit or push was made.
