# Knas & Krisp developer handoff

Use this directory as the shared visual reference for Stage 1. Established treatments in the exported originals are the visual baseline. [PRD.md](../PRD.md) governs behaviour, URLs and acceptance criteria. [ER.md](../ER.md) defines persisted data. Group approval is still needed where a Figma panel or the [design audit](design-audit.md) marks a proposal or an open decision.

The [original Figma file](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp) contains [Desktop wireframes](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=0-1), [Mobile wireframes](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-2) and the [Design System](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-2). The local PNGs and Markdown contain the handoff needed for day-to-day development without Figma access.

## Directory structure

| Location | Contents |
| --- | --- |
| `docs/design/desktop/` | Eleven 1440px-wide original desktop frames |
| `docs/design/mobile/` | Eleven 390px-wide original mobile frames |
| `docs/design/references/` | Twelve original design-system panels |
| [design-system.md](design-system.md) | Brand, native tokens and styles, component metrics, asset provenance and implementation guidance |
| [design-audit.md](design-audit.md) | PRD reconciliation and outstanding decisions by priority |
| `public/brand/` | Established light wordmark and original campaign JPEG |
| `public/products/` | Eight vector packs from the catalogue and the desktop detail pack |
| `public/illustrations/` | Mobile product detail illustration |

## Storefront references

Each Figma node link opens the corresponding original. The PNGs are at native frame resolution, including the full scroll length. Read desktop and mobile together.

| Reference | Stage 1 PRD mapping | Desktop | Mobile |
| --- | --- | --- | --- |
| Marketing homepage | No separate page in the PRD. See the routing decision below. | [PNG](desktop/homepage.png) · [1:2](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-2) | [PNG](mobile/homepage.png) · [6:3](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-3) |
| Product catalogue | P1, P3 · `/` | [PNG](desktop/catalogue.png) · [1:102](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-102) | [PNG](mobile/catalogue.png) · [6:4](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-4) |
| Product details | P2 · `/produkter/[slug]` | [PNG](desktop/product-details.png) · [1:228](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-228) | [PNG](mobile/product-details.png) · [6:5](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-5) |
| Cart | P4 · `/varukorg` | [PNG](desktop/cart.png) · [1:273](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-273) | [PNG](mobile/cart.png) · [6:6](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-6) |
| Checkout | O1, O2 · `/kassa` | [PNG](desktop/checkout.png) · [1:328](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-328) | [PNG](mobile/checkout.png) · [6:7](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-7) |
| Login | A2 · guest state of `/konto` | [PNG](desktop/login.png) · [1:389](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-389) | [PNG](mobile/login.png) · [6:8](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-8) |
| Account | A2, A3 · signed-in state of `/konto` | [PNG](desktop/account.png) · [1:417](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-417) | [PNG](mobile/account.png) · [6:9](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-9) |
| Our story | P3 · `/var-historia` | [PNG](desktop/our-story.png) · [1:478](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-478) | [PNG](mobile/our-story.png) · [6:10](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-10) |
| Flavour guide | P3 · `/smakguiden` | [PNG](desktop/flavour-guide.png) · [1:522](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=1-522) | [PNG](mobile/flavour-guide.png) · [6:11](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=6-11) |
| Registration | A1 · `/konto/skapa-konto` | [PNG](desktop/registration.png) · [20:475](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=20-475) | [PNG](mobile/registration.png) · [20:305](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=20-305) |
| Order confirmation | O2 · success state of `/kassa` | [PNG](desktop/order-confirmation.png) · [20:513](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=20-513) | [PNG](mobile/order-confirmation.png) · [20:358](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=20-358) |

The catalogue reference is the visual basis for **Alla smaker** at `/`. The separate marketing homepage records an existing Figma design. Its route and standalone scope need a PRD decision before implementation. Login and account are two states of `/konto`. In checkout, render the guest or signed-in state according to the current session. The signed-in specimen appears below the desktop summary and below the mobile submit button as a reference for that alternative state. Order confirmation appears after successful submission at `/kassa`.

### Account and checkout design updates

- **Account:** The blue welcome panel shows **Hej, Alexander!** for a customer named Alexander, or **Hej, krispälskare!** for an account without a profile. The verified email stays in the account panel. The mobile greeting appears in the existing welcome area. The reference frames still show the earlier account treatment.
- **Registration:** The reference frames omit six required fields. Keep the registration layout and reuse the existing form patterns from [checkout](desktop/checkout.png) and [Actions and Forms](references/actions-and-forms.png) for **Förnamn**, **Efternamn**, **Telefonnummer**, **Gatuadress**, **Postnummer**, and **Ort**, alongside email and password.
- **Signed-in checkout:** Use the existing checkout form for saved defaults and per-order edits. Keep the verified email visible. Follow the PRD for form precedence and behaviour when a customer has no profile.

## Design system references

| Panel | Local export | Figma frame |
| --- | --- | --- |
| Brand Assets | [PNG](references/brand-assets.png) | [13:225](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=13-225) |
| Typography | [PNG](references/typography.png) | [2:4](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-4) |
| Colour Tokens | [PNG](references/colour-tokens.png) | [2:5](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-5) |
| Spacing and Layout | [PNG](references/spacing-and-layout.png) | [2:6](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-6) |
| Borders, Effects and Icons | [PNG](references/borders-effects-and-icons.png) | [2:7](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-7) |
| Actions and Forms | [PNG](references/actions-and-forms.png) | [2:8](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-8) |
| Commerce Components | [PNG](references/commerce-components.png) | [2:9](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-9) |
| Accessibility and Decisions | [PNG](references/accessibility-and-decisions.png) | [2:10](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=2-10) |
| Responsive Rules | [PNG](references/responsive-rules.png) | [13:414](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=13-414) |
| Native Metric Tokens | [PNG](references/native-metric-tokens.png) | [13:1433](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=13-1433) |
| Shared Navigation and Interaction Components | [PNG](references/shared-navigation-and-interaction-components.png) | [13:603](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=13-603) |
| UI States | [PNG](references/ui-states.png) | [13:253](https://www.figma.com/design/802dT8Ves3vvIgB3yxmbwQ/Design-system---Knas---Krisp?node-id=13-253) |

The desktop and mobile indexes on the Design System page are navigation aids. The original screen frames above provide the visual implementation detail.

## Using this handoff in Codex and Claude Code

1. In either agent, include the ticket and point to `AGENTS.md`, `docs/PRD.md`, `docs/ER.md` and this README. Ask it to open the relevant local desktop and mobile PNGs, the component guidance and any related audit finding.
2. Plan the ticket and get the ticket owner's approval before coding. Use the PRD for functionality and the design system for visual treatments. Raise unresolved decisions when they affect the ticket, and reproduce Swedish customer-facing copy where it matches the PRD.
3. Implement the underlying elements in the app and reuse the assets from `public/`. Use the PNGs to check the implementation in the browser. For long mobile PNGs, view at native size and scroll to inspect text and controls.
4. Check the ticket's normal entry point, compare both measured viewport widths, and follow the integration and manual verification rules in `AGENTS.md`.

## Updating the references

1. Compare the approved Figma change with the PRD. Record behaviour or route changes in the PRD through the team's spec process.
2. Confirm the frame name, page and node ID in Figma. Export the original frame as a PNG at 1×, using Figma or the connected Figma MCP. Download the result into the matching path above. Preserve the existing filenames so agent instructions and relative links keep working.
3. For reusable artwork, export the specific asset layer. Prefer outlined SVG for vector artwork and the original image format for photography. Keep the source node in the [asset inventory](design-system.md#reusable-assets). Retain proposals in the reference panels while approval is pending.
4. Open each changed image and check the expected dimensions, content and filename. Update the token tables, links or audit findings when their source changes. Review the files together in version control. Store the downloaded files and canonical Figma node links.

## Remaining decisions

The group still needs to settle the homepage route, catalogue CTA behaviour, final assortment and copy, registration password guidance, rating visuals after the PRD update, and the visual proposals for interaction states, responsive interpolation and new brand marks. See the [design audit](design-audit.md) for the impact on individual tickets.
