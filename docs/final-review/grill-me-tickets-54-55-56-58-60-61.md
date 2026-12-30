# Knas & Krisp – Final review: grill-me brief

> Status: proposed scope for discussion, not approved tickets or permission to implement.
> Proposed tickets: 54, 55, 56, 58, 60 and 61. Confirm numbering and ownership against current `main` before creating tickets.
> Basis: Sibar's *E-shop i Next.js – Etapp 2* (pp. 1–5), the previous static review of `main` (`cd172715d468a3aa3e01a79b91b45a4766dfed74`), the group's PRD/ER and project constraints. Recheck findings against the current code and Ticket 35 results. The original Stage 1 assignment must also be consulted for the full submission and assessment requirements.

## Why we are doing this

The shop is close to submission. Our goal is not to introduce new features or redesign the application, but to deliver a secure, stable, understandable and well-tested shop that meets Sibar's requirements. We want clear separation of concerns (SoC), consistent validation, and no unnecessary code or assets. Every change should be easy for the group to explain and demonstrate.

First establish the Ticket 35 baseline: run the existing tests, build and lint, and record manual and Vercel verification results. Distinguish confirmed failures, static review findings and unverified behavior. Do not mark a requirement as passed without evidence. If baseline verification is blocked, record why and agree how to proceed. After changes, repeat the relevant checks and final regression verification.

### Relevant teacher requirements

| Source | Requirement relevant to this review |
| --- | --- |
| Stage 2, pp. 1–2 | Search with pagination and URL state; database is authoritative for price and stock; sold-out products cannot be bought. |
| Stage 2, p. 2 | Confirmation page only displays status and is accessible only to the customer who owns the order; it never changes order status. Interrupted payment preserves the cart. Expired Stripe sessions cancel pending orders. |
| Stage 2, pp. 2–3 | Payment and stock update atomically; email and search sync are independent non-fatal effects after a newly paid order. |
| Stage 2, p. 3 | External service communication belongs in `lib/integrations/` (`search.ts`, `payment.ts`, `email.ts`); the rest of the app uses our own functions and types. Each external call has a timeout and understandable error handling. |
| Stage 2, p. 3 | External input is validated with Zod; invalid input gives HTTP 400 or a suitable page message. Stripe's webhook signature is the stated exception. Secrets remain server-side except the embedded Stripe publishable key; Stripe uses test mode. |
| Stage 2, pp. 3–4 | Update the existing constraints, PRD, ER and tickets; record touchpoints, test each ticket manually and with integration tests, and fill in the prompt log. |
| Stage 2, p. 5 | Verify the complete Definition of Done, including Vercel, integration tests and build. README explains service setup; `.env.example` lists keys without values. The original group assignment governs submission, presentation, assessment and reflection. |

SoC improvements and dead-code removal are our own quality goals, not separate explicit teacher requirements. The adapter boundary is, however, an explicit requirement.

## Proposed scope

| Ticket | Proposed owner | Priority | Desired outcome |
| --- | --- | --- | --- |
| 54 – Secure guest order confirmation | Orders (Maria), coordinate with Account | Must review/fix if needed | Guest order access satisfies the agreed ownership requirement. |
| 55 – Preserve cart until payment is confirmed | Orders (Maria), coordinate with Products & Cart | Must verify/fix if needed | Interrupted or failed payments do not lose the cart. |
| 56 – Consistent Zod validation | Account (Alex) | Must address confirmed requirement gaps | Incoming Account data is validated consistently. |
| 58 – Algolia adapter and product input validation | Products & Cart (Lina) | Must address confirmed validation/adapter gaps; should simplify adapter | Clear search boundary and validated product-related inputs. |
| 60 – Remove unused code and assets | One agreed owner, coordinate with all roles | Should; optional low-value cleanup | Remove only demonstrably unused material without changing behavior. |
| 61 – Final documentation and requirement audit | Account (Alex), all contribute evidence | Must | Traceable requirements, accurate documentation and final verification. |

Tickets 57 and 59 are intentionally excluded. Do not expand these six tickets to include their proposed refactors unless the group explicitly changes scope.

## 54 – Secure guest order confirmation

**Why:** Sibar requires the confirmation page to be read-only and available only to the customer who owns the order (p. 2). We support guest checkout as well as account orders, so ownership must be defined for both.

**Observed:** `app/(orders)/kassa/bekraftelse/page.tsx` checks account ownership, but guest orders can be read by anyone presenting their Stripe session ID. The page can contain contact and delivery details. `tests/order-confirmation.test.ts` currently explicitly allows guest access with either login state. A session ID is hard to guess, but possession is the only guest access check. This is a static finding, not evidence that an actual disclosure has occurred.

**Desired outcome / candidate acceptance checks:**

- [ ] Agree what proves guest ownership and whether the current bearer-style session ID is sufficient for the assignment. Prefer a simple server-controlled mechanism if more protection is required (e.g. order-bound secure HttpOnly cookie or guest session).
- [ ] The actual guest can return from Stripe and refresh the confirmation page, including while payment is pending.
- [ ] An unrelated browser cannot read guest order details merely by presenting the session ID if the stronger access model is chosen.
- [ ] The signed-in owner can view their account order; other customers and signed-out visitors cannot.
- [ ] Confirmation remains read-only: only the webhook changes payment status.
- [ ] Agree behavior for a missing/expired guest credential and existing guest orders. Test denied and permitted access without leaking personal data.

**Grill question:** What ownership guarantee does Sibar expect for a guest, and what is the simplest solution that preserves the checkout journey? Agree any cookie or database changes before updating PRD/ER. No mandatory account registration or email verification by default.

## 55 – Preserve cart until payment is confirmed

**Why:** Sibar explicitly requires the cart to remain after interrupted payment (p. 2). Payment status must be controlled by Stripe's webhook, not the confirmation page.

**Observed:** `ClearConfirmationCart.tsx` is rendered by the confirmation page for both `pending` and `paid`. This can clear the browser cart before the database confirms a successful payment. It is not yet a reproduced failure of the interrupted-payment journey.

**Desired outcome / candidate acceptance checks:**

- [ ] Reproduce and document successful, pending, interrupted and expired payment journeys before choosing a fix.
- [ ] Preserve the cart when payment is interrupted, fails or expires without a successful purchase.
- [ ] Agree when a confirmed purchase clears or reconciles the cart; do not remove unrelated/newly added items by refreshing an old confirmation page.
- [ ] Payment confirmation continues to update when the webhook marks an order paid; refreshing the page never changes order status.
- [ ] Expired sessions cancel pending orders and release stock reservations as before.
- [ ] Verify in a real browser with test-mode Stripe; add or update appropriate integration tests for server behavior and record client-side manual evidence.

**Grill question:** Is moving the clear action to `paid` enough, or must we also prevent old confirmation pages from clearing a new cart? Agree the smallest reliable behavior together with Products & Cart.

## 56 – Consistent Zod validation for Account

**Why:** Sibar requires Zod for data coming from outside the application (p. 3). Validation should be predictable, maintainable and preserve clear Swedish errors.

**Observed:** `app/api/auth/login/route.ts` uses manual type checks; `app/api/auth/register/route.ts` uses manual field validation. Checkout already uses Zod and some of its contact rules overlap with registration. Existing validation is not necessarily insecure; the concern is consistency and teacher compliance.

**Desired outcome / candidate acceptance checks:**

- [ ] Identify all Account-owned request bodies and parameters and confirm which are within the Zod requirement. Use Zod for confirmed gaps rather than rewriting working validation indiscriminately.
- [ ] Malformed input returns 400 or a suitable page error as applicable; well-formed but incorrect login credentials continue to return 401. Agree any necessary API contract changes with the group and update tests/PRD.
- [ ] Existing registration, login, immediate session creation and Swedish field errors continue to work. Preserve password semantics, origin checks, authentication and authorization.
- [ ] Reuse truly shared validation rules (e.g. phone/postcode) where it improves readability; coordinate any checkout changes with Orders.
- [ ] Test malformed JSON, missing/wrong-type fields and the existing valid/invalid authentication flows; never log passwords or secrets.

**Grill question:** Does the Stage 2 Zod requirement cover all earlier routes or only new integration-related input? What shared rules justify extraction, and what should stay local? No new validation dependencies.

## 58 – Algolia adapter and product input validation

**Why:** Sibar requires service adapters, application-owned functions/types, timeouts, Zod validation and the database as source of truth (pp. 1–3). We want the search adapter to have a clear responsibility without changing the user experience.

**Observed:** `lib/integrations/search.ts` directly imports `getSearchableProducts` from `lib/products.ts` for full indexing. This couples the adapter to database-backed product retrieval; it is a SoC improvement opportunity rather than proof of a failed teacher requirement. `scripts/index-search.ts` calls the indexing function; `lib/sync-product-stock.ts` already fetches products and passes them to the adapter. `app/api/cart/route.ts` reads product IDs without a Zod schema, while `app/sok/page.tsx` validates search and page parameters with Zod.

**Desired outcome / candidate acceptance checks:**

- [ ] Review all Products & Cart input boundaries (cart API, search/catalogue parameters and product routes) and address confirmed Zod gaps. Preserve valid empty-cart and missing-product behavior; agree the response to malformed IDs.
- [ ] If the refactor is approved, make the indexing caller retrieve products and pass them to the Algolia adapter, so the adapter handles Algolia communication rather than database retrieval. Keep app-owned contracts simple; do not add repository/factory layers solely for architecture.
- [ ] `npm run search:index`, search, pagination, product prices and available-stock behavior still work as documented.
- [ ] The database remains authoritative; Algolia receives the new stock after a paid order. Search/write timeouts and failure behavior remain intact; a failed Algolia call does not prevent checkout or undo payment.
- [ ] Update affected integration tests and verify valid/invalid inputs and indexing behavior. Do not clear or reindex a shared live index without group approval.

**Grill question:** What does the adapter requirement actually demand, and does moving data retrieval out of the adapter improve the code enough to justify the change now? Which inputs are untrusted and need schema validation?

## 60 – Remove unused code and assets

**Why:** This is a group quality improvement. A smaller, more focused codebase is easier to explain, review and maintain. It is not a request for a new architecture or a blanket deletion of files.

**Observed:** The previous review identified categories to inspect but did not prove that specific files are unused. No deletion list has been approved.

**Desired outcome / candidate acceptance checks:**

- [ ] Produce a short evidence-based deletion list first: path/symbol, why it is unused, and how this was verified. Prioritize dead components, hooks, exports, imports and obsolete dependencies; CSS/assets only where safe.
- [ ] Check Next.js file conventions, dynamic imports, runtime references, CSS class strings, public asset URLs, database seed paths, scripts, tests and documentation before deleting anything. A missing static import alone is not proof of dead code.
- [ ] Remove only approved, demonstrably unused material; keep required integration SDKs, migrations, prompt logs, historical verification and design/assessment evidence.
- [ ] Keep changes small, behavior-preserving and reviewable. Run lint, build and relevant tests; manually smoke-test affected routes. No new dependency for dead-code analysis unless separately approved.

**Grill question:** Which specific removals are worth doing before submission, and what evidence makes each removal safe? Assign one owner and coordinate file changes with the relevant roles.

## 61 – Final documentation and requirement audit

**Why:** Sibar requires the existing PRD/ER, touchpoints, tickets, prompt logs, manual and integration verification, service setup documentation and `.env.example` (pp. 3–5). The original Stage 1 assignment also governs final submission and assessment. We want the documentation to match what the shop actually does, without duplicating sources of truth.

**Observed:** The repo contains `docs/stage-2/etapp-2-checklista.md`, PRD, ER, role-specific tickets, prompt logs and README. In the reviewed snapshot Ticket 35 had checked acceptance criteria but unchecked Done when items. Its current status and evidence must be rechecked. The earlier review did not independently verify every Stage 1 requirement or deployed settings.

**Desired outcome / candidate acceptance checks:**

- [ ] Compare both teacher assignment documents against current code, tests and recorded evidence. Use the existing Stage 2 checklist, and record pass/fail/unverified/blocked with evidence and responsible owner. Obtain Stage 1 source before claiming full compliance.
- [ ] Resolve or explicitly document interpretations: admin HTTP 401 vs 403; order email drawn from the saved order (including guest checkout); scope of Zod and embedded Stripe client integration. Do not silently change agreed API contracts.
- [ ] README accurately and concisely explains local setup, all three services, verification and deployment; `.env.example` lists every required key name without secret values (distinguish non-secret defaults).
- [ ] PRD/ER reflect final approved behavior, ownership/stock decisions and touchpoints; ticket files and prompt logs accurately record work and verification. Retain historical evidence and constraints. Avoid parallel competing specifications.
- [ ] Final evidence includes current commit SHA, `npm test` against the configured running development server, `npm run build`, `npm run lint`, manual tests and Vercel end-to-end verification per Ticket 35 and the teacher checklist. Record local vs Vercel tests separately; do not mark blocked or skipped checks as passed.
- [ ] Verify submission, presentation and individual reflection requirements from the original group assignment; each student remains responsible for their own reflection.

**Grill question:** What evidence is still missing, who owns it, and which documentation changes are necessary for the final submission? Start with the baseline and finish this ticket after the approved changes so the docs describe the delivered code.

## Constraints and suggested sequence

- Follow `AGENTS.md`: readable student-level code, server components by default, Route Handlers for writes, parameterized SQL, no new libraries without approval, one owner and reviewable scope per ticket.
- Do not read `.env` directly or expose secrets. Do not change shared database, Stripe, Algolia, Resend or Vercel settings without explicit approval. Keep Stripe in test mode and use approved test recipients/fixtures. Do not control the user's browser.
- Do not implement, create branches/tickets, commit, push or merge during this grilling session. Avoid feature creep and major structural changes.
- Suggested order: Ticket 35 baseline → grill and agree scope → 54/55 and confirmed validation gaps in 56/58 (coordinate shared files) → optional safe cleanup 60 → finalize 61 and repeat regression checks. Ticket 61 can begin the requirements audit early; completion is last. Independent work may proceed in parallel only after ownership/dependencies are agreed.

## Instructions for grill-me

Read `AGENTS.md`, `docs/PRD.md`, `docs/ER.md`, `docs/tickets/`, `docs/stage-2/etapp-2-checklista.md`, this brief, the teacher's assignment documents and the available Ticket 35 report. Inspect the current code before asking questions. Ask one question at a time; challenge assumptions, distinguish mandatory requirements from recommendations, and prefer the simplest solution that achieves the agreed outcome.

For each proposed ticket, agree: the real problem and evidence; whether to keep, narrow, split or drop it; owner and dependencies; observable acceptance criteria; manual and automated verification; any necessary PRD/ER/API contract changes. Use the existing project formats in subsequent `to-spec` and `to-tickets` sessions only after approval.

Finish with an agreed decision summary, unresolved questions and proposed ticket order. Stop without implementing anything.
