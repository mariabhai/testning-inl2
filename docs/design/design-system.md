# Knas & Krisp design system

The original desktop and mobile frames govern the existing visual treatment. The [PRD](../PRD.md) governs Stage 1 behaviour. Dimensions below are CSS pixels when carried into the app. **Existing** means present on a storefront frame or explicitly identified as source-derived in Figma. **Proposed** means the file records a candidate treatment pending group approval. A native variable, style or component can hold a proposed value. **Missing** means the handoff supplies no approved value or behaviour.

## Brand

- **Wordmark.** The established light lockup stacks near-black **KNAS** over cobalt **& KRISP** in Archivo Black on cream. The Figma live master uses size 80 at 4× scale, with automatic line height and zero tracking. The outlined light SVG is the application asset. The native source-size check is 94 × 42. The cream-and-lime inverse, compact **K / & K** lockup and notched **K** symbol and favicon are proposals.
- **Placement and clear space.** The brand panel proposes clear space on each side of half the visible cap height of **K** for the wordmark, and one quarter of the artwork width for the symbol. Its proposed minima are 94 × 42 for the wordmark, 48 wide for the compact mark, and 16 for the symbol. The favicon proposal places 24px artwork inside a 32 × 32 viewBox with 4px clearance. Check these sizes in the browser before approval. The panel calls for preserving letter edges and proportions, flat colours and uncluttered backing.
- **Graphic language.** Full-bleed cobalt and near-black panels, lime CTAs and tickers, cream content, square outlines and hard offset CTA shadows. Packaging uses flat colours, illustrated chip ellipses and occasional slight rotation. Bright round editorial stamps supplement the artwork. Form labels and controls stay level.
- **Tone of voice.** Observed copy is playful, direct and Swedish. The brand uses lines such as **Oväntad smak. Oblygt krisp.** and **Gjort för äventyrliga munnar**. Form, error and order copy uses plain Swedish labels and clear action names. The file supplies examples. Final story and catalogue copy remain PRD decisions.
- **Product artwork.** The catalogue uses eight illustrated bags on sand backplates. The strawberry detail uses a pink backplate and a separate detail artwork treatment. The homepage and story use different crops of one campaign JPEG. Colours printed on packs have their own roles, including for flavours whose guide colour differs.

[Brand Assets](references/brand-assets.png) · [Homepage](desktop/homepage.png) · [Our story](desktop/our-story.png)

## Typography

Archivo Black Regular is the heavy display face at CSS weight 400. DM Sans Regular 400 and Bold 700 carry interface copy. Native Text Styles use zero tracking. Use letter spacing of 0px for these roles. The following are the actual named style values. **Size / line height** pairs describe the standardized roles recorded in Figma.

| Role | Font and weight | Desktop | Mobile |
| --- | --- | --- | --- |
| Display | Archivo Black 400 | 76 / 84px | 40 / 44px |
| H1 | Archivo Black 400 | 54 / 60px | 36 / 40px |
| H2 | Archivo Black 400 | 50 / 56px | 30 / 36px |
| H3 | Archivo Black 400 | 30 / 36px | 24 / 30px |
| H4 | Archivo Black 400 | 22 / 28px | 20 / 26px |
| Body large | DM Sans 400 | 18 / 28px | 18 / 28px |
| Body regular | DM Sans 400 | 17 / 26px | 16 / 24px |
| Body small | DM Sans 400 | 13 / 20px | 14 / 22px |
| Label | DM Sans 700 | 11 / 16px | 12 / 16px |
| Button | DM Sans 700 | 13 / 18px | 14 / 20px |
| Caption | DM Sans 400 | 12 / 18px | 12 / 18px |

- **Existing desktop anchors.** The homepage campaign title is 76 with automatic line height, the catalogue headline is 66 with automatic line height, the product title is 54, and the homepage section heading is 50. Source title exceptions span 52–68. Desktop price has a source style at DM Sans Bold 17/21. Pack logo and flavour styles are Archivo Black 13 and 17 with automatic line height.
- **Existing mobile anchors.** The 390px originals use 40/44 for the homepage display and account-entry campaign text, 36/40 for the catalogue and registration headings, and 30/36 for the product heading and homepage section headings. Mobile cards retain 22/28 titles and 13px detail text. Mobile body copy uses 16/24 or 14/22 in the source.
- **Proposed.** Uniform role mapping and explicit desktop line heights require approval. Native Mobile style descriptions still say proposed, even where the 390px frames verify particular sizes. Examples include the proposed 20/26 mobile H4 beside existing 22/28 product-card titles. Preserve observed source exceptions when implementing the corresponding screen.

[Typography](references/typography.png) · [Desktop catalogue](desktop/catalogue.png) · [Mobile product detail](mobile/product-details.png)

## Design tokens

Native Figma Variables have two local collections, **Knas and Krisp / Semantic** and **Knas and Krisp / Dimensions**, each with a single mode. The English role names below describe their use. The native names preserve the mapping back to Figma.

| Semantic role | Native variable | Value | Status and use |
| --- | --- | --- | --- |
| Brand cobalt | `color/primary` | `#1736D2` | Existing. |
| Brand near-black | `color/secondary` | `#141414` | Existing. |
| Action lime | `color/accent` | `#C8FF38` | Existing. |
| Canvas cream | `color/background` | `#FFF9E9` | Existing. |
| White surface | `color/surface` | `#FFFFFF` | Existing. |
| Product media sand | `color/surface-product` | `#F3E9CE` | Existing. |
| Primary text | `color/text-primary` | `#141414` | Existing. |
| Secondary text | `color/text-secondary` | `#66635C` | Existing. |
| Inverse text | `color/text-inverse` | `#FFFFFF` | Existing. |
| Muted text on dark | `color/text-muted-dark` | `#999999` | Existing. |
| Strong outline | `color/border` | `#141414` | Existing. |
| Subtle divider | `color/border-subtle` | `#999999` | Existing decorative divider. |
| Confirmation green | `color/success` | `#23863A` | Existing hue. Small text on cream fails contrast. |
| Success status dot | `color/success-indicator` | `#32C24D` | Existing status dot. Pair it with text. |
| Demo notice surface | `color/warning-surface` | `#FFF0B8` | Existing. |
| Warning text | `color/warning` | `#141414` | Proposed dark warning role. |
| Error border | `color/error` | `#FF4A2E` | Proposed error role using the existing heat hue. |
| Focus indicator | `color/focus` | `#1736D2` | Proposed focus role using brand cobalt. |
| Sweet & salty | `flavour/sweet-salty` | `#FF4F87` | Existing. |
| Hot | `flavour/hot` | `#FF7043` | Existing. |
| Sour | `flavour/sour` | `#FFE049` | Existing. |
| Umami | `flavour/umami` | `#8B68F2` | Existing. |
| Wild card | `flavour/wild` | `#36D1C4` | Existing. |
| Miso pack orange | `product/miso` | `#FF9F1C` | Existing artwork colour. |
| Lime pack green | `product/lime` | `#B7F32C` | Existing artwork colour. |
| Cocoa pack violet | `product/cocoa` | `#CF79FF` | Existing artwork colour. |
| Chip illustration gold | `decoration/chip` | `#FFD45C` | Existing artwork colour. |
| Strawberry backplate pink | `product/strawberry-surface` | `#FFE7EF` | Existing artwork colour. |
| Dark-surface outline | `color/border-dark` | `#666666` | Existing outline on near-black. |
| Muted copyright | `color/copyright` | `#777777` | Existing footer copy. Small text on near-black fails contrast. |

Use visible Swedish names for the five flavour categories (**Sött & Salt**, **Hett**, **Syrligt**, **Umami**, **Vilda Kort**). The category label carries meaning alongside the colour.

### Spacing, borders and effects

| Role | Value | Status |
| --- | --- | --- |
| Page and control spacing | 16, 20, 56, 64, 72 | Native `space/*` values described as source-aligned. |
| Supplementary spacing | 4, 8, 12, 24, 32, 40, 48, 80, 96 | Native `space/*` values described as proposed scale normalization. Individual measurements such as the 40px desktop card gutter and 32px mobile row gap are observed in the source. |
| Square corner, filter, badge | 0, 22, 13 | Native `radius/none`, `radius/filter`, `radius/badge`. Square controls and panels, pill filters, round cart badge. |
| Default and subtle borders | 2, 1 | Native `border/default`, `border/subtle`. Source uses 3px for occasional decorative emphasis. |
| Button and input heights | 56, 52 | Native `size/button`, `size/input`. |
| Focus and touch target | 3, 44 | Native `border/focus`, `size/touch-target`. Proposed standardized metrics. |
| Action shadow | `5px 5px 0 0 #141414` | Native Effect Style `Knas and Krisp/Shadow/Action` is the standardized equivalent of the source offset rectangle. Hover 3px and active 0px offsets are proposals. |
| Icon glyphs | Arrow 20–22, plus 25, quantity symbols 15–17, decorative sparkle 11 | Observed DM Sans glyph sizes. The shared glyph components use a 24 × 24 box. The unified glyph box and 44 × 44 hit target are proposed implementation metrics. |

[Spacing and Layout](references/spacing-and-layout.png) · [Borders, Effects and Icons](references/borders-effects-and-icons.png) · [Native Metric Tokens](references/native-metric-tokens.png)

### Containers and responsive layouts

| Region | Existing 390px mobile | Existing 1440px desktop |
| --- | --- | --- |
| Shared navigation | 112px outlined header, built from a 64px brand/account/cart row and 44px route row. All three route labels are visible. | 78px single row with 56px left brand inset. |
| Catalogue | 16px page inset. One centred 300px card in 358px of content, 32px row gap. Three filter rows, 44px high with 8px row gaps. | Four 300px cards with 40px gutters. Grid starts at x72 and ends 48px before the right edge. Source insets vary by page. |
| Editorial pages | 16px insets with full-bleed colour fields and vertically stacked content. | Story and guide use 64px insets. The guide has 410px cards with 28px gaps. Homepage hero is 620px high and its ticker 58px. |
| Cart | Stacked items, with actions below each item's description. Summary follows the cart. Local reference uses 32px major gaps and 24px total-panel padding. | Cart lines beside totals. Cart and checkout layouts use 56px source insets where specified. |
| Checkout | 16px inset. Contact → delivery → summary → **Lägg beställning**. | 800px form panel beside 640px summary panel. |

**Proposed interpolation.** Below 640px use 16px padding and one column. At 640px use 24px inset and 24px gaps, with two columns subject to fit. At 768px use 32px inset. At 1024px use 48px inset and three columns with 24px gaps. At 1280px use 56px inset and four columns with 40px gaps. Native breakpoints are `640 / 768 / 1024 / 1280` and `layout/container-max` is 1328. Approval is pending for these values, the breakpoints for splitting cart and checkout, and the proposed 80px desktop and 48px mobile section padding. Two fixed 300px cards plus a 24px gap and two 24px insets need 672px. The 640–671px layout needs an explicit choice about card scaling or a single column.

[Responsive Rules](references/responsive-rules.png)

## Components and states

The dimensions describe native components or storefront anchors as identified. A component specimen can have a different width from the page where it is used.

| Component | Existing source or native specimen | Variants, proposals and missing information |
| --- | --- | --- |
| Button | Primary default is the lime 360 × 56 checkout specimen, square with 2px near-black outline, 22px horizontal inset and a 5px hard shadow. Width varies by context. | Native primary default, hover, focus, active and disabled. Secondary has a default and a companion set for all five states. Additional styling and the secondary treatment are proposals. |
| ProductCard | 300 × 497 native default/focus specimens. Media 300 × 360, 18px media-to-category gap, title 22px Archivo Black, 13px description, bold 17px price, 44px round add action. Desktop catalogue originals use 300 × 490 card frames. | Focus specimen adds a proposed 3px cobalt outline. Keep the product link separate from any add action. Card add behaviour and the rating layout need decisions. |
| CategoryFilter | Pill as wide as its text, at least 44px high (145 × 42 on desktop in Figma), 22px radius, 2px outline, 20px inset and 20px desktop pill gaps. Component selected treatment is cobalt and white. The default catalogue reset button in the original is near-black. | Default and selected source treatments. Focus, disabled, hover and active styling are proposals. Multi-select uses independent toggles, and **Alla produkter** clears selection. |
| Navigation | Desktop native extraction 1088 × 78 of a 1440px-wide source header. Mobile native component 390 × 112. The route labels remain visible in both. | Proposed active underline and focus treatment. Use the PRD routes and reflect the current page with `aria-current`. Checkout and desktop auth references show simplified chrome. |
| Footer | Native viewport variants 1440 × 300 and 390 × 344. Near-black background, wordmark, navigation link groups and muted copyright. The original editorial footer heights vary. | Footer refinements use the shared component sheet. Stage 1 has no newsletter or offers. Copyright contrast needs review. |
| CartBadge | 25 × 25 lime circle with 2px outline and bold 12px count. Native specimens show 0, 1 and 99. | Count variants are sample content. Display the sum of quantities defined by the PRD. Keep the count with the cart link. |
| CartItem | Native Auto Layout specimen 820 × 175 with a 146px media slot, 23px title, 13px description, 16px price and text action **Ta bort**. Source cart notes record a 155 × 175 plate and 34px text gap. | Mobile original stacks the item and action row. The unavailable-item notice uses its own specimen. |
| QuantitySelector | 140 × 50 source cart control with square 2px outline. Product detail control uses 140 × 56. | Default source. Focus, minimum, hover, active and disabled specimens are proposed. Use **Minska antal** and **Öka antal** as accessible names. |
| FormField | 52px field height, 16px inset, 2px square outline, white source field, 7px checkout label gap. Source label is DM Sans Bold 10px and placeholder 13px regular. Standard native specimen 630 × 73, error 630 × 103. | Default, focus, error and disabled specimens. Improved placeholder colour, focus, orange error outline and disabled styling are proposals. Use persistent labels and linked Swedish field errors. |
| Alert | Existing cream-yellow demo notice treatment with square outline, 48px high in the source. The native Info, Success and Error specimens are each 630 × 56. | Success and Error treatments are proposed. Use text for meaning. The removed-product notice has a 744 × 154 reference. |
| EmptyState | Proposed 630 × 211 commerce specimen, plus 540 × 218 UI-state specimens for Cart, Order history and No results. | The PRD requires the relevant empty behaviour. Exact composition is pending. Keep filters visible in no-results, keep the account panel in empty history and offer **Alla smaker** for an empty cart or checkout as specified. |
| LoadingState | Proposed Products 812 × 344 and Submitting 812 × 234 specimens. | Static skeleton and pending references. Animation and timing are unspecified. Announce pending work politely and retain the form and page context. |

Figma also supplies registration validation, general form validation, guest and signed-in checkout, category multi-selection, order confirmation and removed-product notice specimens. The UI States sheet describes their compositions as proposed. The PRD governs the corresponding behaviours.

[Actions and Forms](references/actions-and-forms.png) · [Commerce Components](references/commerce-components.png) · [Shared Navigation and Interaction Components](references/shared-navigation-and-interaction-components.png) · [UI States](references/ui-states.png)

## Reusable assets

| Asset | Local file | Figma source node |
| --- | --- | --- |
| Established outlined light wordmark | [wordmark-light.svg](../../public/brand/wordmark-light.svg) | `13:308` |
| Original 260 × 195 campaign photo shared by homepage and story | [campaign-photo.jpg](../../public/brand/campaign-photo.jpg) | Image fill on `1:24`, reused on `1:493`, `6:149` and `6:721` |
| Jordgubbsstök | [jordgubbsstok.svg](../../public/products/jordgubbsstok.svg) | `9:254` |
| Misomagi | [misomagi.svg](../../public/products/misomagi.svg) | `9:257` |
| Limelarm | [limelarm.svg](../../public/products/limelarm.svg) | `9:260` |
| Dilldans | [dilldans.svg](../../public/products/dilldans.svg) | `9:263` |
| Tryffeltrubbel | [tryffeltrubbel.svg](../../public/products/tryffeltrubbel.svg) | `9:266` |
| Mangohetta | [mangohetta.svg](../../public/products/mangohetta.svg) | `9:269` |
| Lönnsmäll | [lonnsmall.svg](../../public/products/lonnsmall.svg) | `9:272` |
| Kakaokrisp | [kakaokrisp.svg](../../public/products/kakaokrisp.svg) | `9:275` |
| Jordgubbsstök desktop detail pack | [jordgubbsstok-detail.svg](../../public/products/jordgubbsstok-detail.svg) | `9:284` |
| Jordgubbsstök mobile detail illustration with stamp | [jordgubbsstok-detail.svg](../../public/illustrations/jordgubbsstok-detail.svg) | `6:679` |

The product SVGs document the existing artwork for the illustrated assortment. Final seed products, prices, copy and production photo selection remain open in the PRD. The original campaign photo is smaller than the 765 × 620 desktop hero slot. A higher-resolution original is missing. The proposed dark wordmark, compact lockup, notched symbol and favicon are visible in the Brand Assets reference. Dedicated application exports for those proposals depend on approval. Separate per-product photographs and additional detail illustrations were unavailable in the inspected storefront layers.

## Implementation guidelines

- Build mobile-first with the Next.js App Router. Use Server Components to compose page content and read through `lib/db.ts`. Use small Client Components for local interactivity such as cart controls. Route Handlers own server writes and client requests for server data. Follow the PRD and `AGENTS.md` for authorization and the persistence model.
- Map approved shared values to semantic Tailwind CSS tokens when the responsible ticket needs them. Reuse the same components on both breakpoint layouts and keep page-specific exceptions in their page composition. Support intrinsic height, wrapping and zoom.
- Keep visual components focused on layout, labels and interaction. Pass data and handlers to the relevant controls. Keep pricing, verified session ownership and order persistence in the PRD-defined server flow. Figma checkout and account figures are fictional examples.
- Preserve logical DOM and keyboard order, visible focus, persistent labels, Swedish error messages and associated help with `aria-describedby`. Use `aria-pressed` for filter toggles, polite announcements for cart and loading updates, and urgent alerts where needed. Give icon-only actions accessible labels and hide purely decorative glyphs from assistive technology.
- Check the Figma accessibility targets of 320 CSS px reflow, 200% zoom, long Swedish labels and enlarged hit areas. Verify keyboard, focus and screen-reader behaviour in the actual application. The 44px target and exact focus treatments remain visual proposals in the source.
- Normal text has a 4.5:1 contrast target and large text and essential UI boundaries have a 3:1 target. Verified pairs include near-black on cream 17.53:1, secondary text on cream 5.70:1, and white on cobalt 8.42:1. Existing placeholder grey on white is 2.85:1, confirmation green on cream 4.40:1, red-orange on white 3.35:1, and copyright grey on near-black 4.11:1. Review the proposed colour pairings in the audit before using those combinations for small text.

[Accessibility and Decisions](references/accessibility-and-decisions.png) · [Design audit](design-audit.md)
