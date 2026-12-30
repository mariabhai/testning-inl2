# PRD: Knas och Krisp

## The product

Knas och Krisp is a Swedish prototype shop for people who want to try unexpected crisp flavours. Shoppers can discover featured flavours, browse and search the full assortment, and order as a guest or with an account, paying with a Stripe test card and getting the order confirmation by email. The storefront uses Swedish and displays prices in SEK. No real money changes hands. An admin follows revenue, gross profit and incoming orders, and restocks flavours from fictional suppliers.

## Users

| Who | What they can do |
| --- | --- |
| Guest | Browse and search the shop, use the cart, place an order and pay with a test card, see the order's confirmation and payment status in the browser that paid, get the order confirmation by email, and create an account or sign in. |
| Signed-in customer | Search and use the shop and cart, place and pay for an order under their account, get the order confirmation by email, see their account email and order history with each order's payment status, send a paid order's confirmation again, and sign out, which empties the cart in that browser. |
| Admin | Signs in like a customer and opens the admin panel from **Konto**: sees revenue, paid orders and gross profit, every order with its status, and the stock of each flavour, and registers purchases from fictional suppliers. An admin account is made by hand in Supabase. |
| Stripe | Reports completed and expired payments to the shop's webhook. Only calls with a valid Stripe signature change an order. |

## Pages

| URL | What it shows | Who can see it |
| --- | --- | --- |
| `/` | Landing page with a campaign hero, rolling banner and up to four featured flavours. Legacy `/?kategori=…` links forward to the catalogue with their category selections. | Everyone |
| `/produkter` | **Alla smaker**, with product cards and category filters, eight cards per page, and **Föregående**, **Sida X av Y** and **Nästa** for the page in `page`. Repeat the `kategori` query parameter to select multiple categories. | Everyone |
| `/produkter/[slug]` | Product details, quantity selector, **Lägg i varukorg**, and related flavours. A sold-out flavour shows **Slutknaprad – snart tillbaka!** with the add control disabled. An unknown product shows **Smaken finns inte**. | Everyone |
| `/sok` | **Sökresultat** for the search term in `q`, eight product cards per page, and **Föregående**, **Sida X av Y** and **Nästa** for the page in `page`. A missing or blank `q` redirects to `/produkter`. | Everyone |
| `/var-historia` | **Vår historia**, a short introduction to the brand. | Everyone |
| `/smakguiden` | **Smakguiden**, with descriptions and catalogue links for the five categories. | Everyone |
| `/varukorg` | Cart lines, quantities, subtotal, and a link to checkout, or an empty state. A line with more bags than are available shows how many are left. | Everyone |
| `/kassa` | The checkout form and price summary, or an empty state. A valid submission replaces the form with Stripe's embedded payment form beside the summary. | Everyone |
| `/kassa/bekraftelse` | Order confirmation and payment status for the `session_id` in the URL: the confirmation once paid, or **Det prasslar i kassan…** and **Uppdatera** while the payment is pending, when the page also checks again by itself for up to 30 seconds. An unknown session returns `404`. | A signed-in order's signed-in owner. A guest order's browser that started its payment, for seven days. |
| `/konto` | **Konto**, with a greeting, account email, order history with payment status and **Skicka bekräftelsen igen** on paid orders, five orders per page with **Föregående**, **Sida X av Y** and **Nästa**, and sign-out below it, or the guest sign-in and registration options. An admin also sees an **Admin** link. | Everyone. Account details and orders are visible only to their signed-in owner. |
| `/konto/skapa-konto` | Registration with first name, last name, email, password, phone, street address, postcode, and city. | Guests |
| `/admin` | **Översikt**, with **Omsättning**, **Betalda ordrar** and **Bruttovinst** for all paid orders, and the admin menu **Översikt**, **Orderingång** and **Lager**. | Admins. Signed out redirects to `/konto`. A customer sees **Ingen åtkomst**. |
| `/admin/ordrar` | **Orderingång**, every order newest first with its status, twenty orders per page with **Föregående**, **Sida X av Y** and **Nästa**, and the admin menu. | Admins, as `/admin` |
| `/admin/lager` | **Lager**, each flavour's purchase price and bags, the **Nytt inköp** form, **Senaste inköp**, and the admin menu. | Admins, as `/admin` |
| Unknown storefront URL | Branded Swedish `404` and a link to **Alla smaker**. | Everyone |

The main navigation links to **Alla smaker**, **Vår historia**, **Smakguiden**, **Varukorg**, and the account page, labelled **Logga in** for guests and **Konto** for signed-in shoppers. The wordmark links to the landing page. From Stage 2 the header, and the mobile menu on mobile, has a search field on every page except `/kassa` and the pages under it. Follow the [graphic profile and mockups](design/README.md) and the [approved Stage 2 references](improvements-stage-1/), with this PRD governing behaviour.

Stage 2 uses separate visual references for the [hero layout](improvements-stage-1/images/hero-suggestion.png), [featured section](improvements-stage-1/images/index-suggestion.png), [product details](improvements-stage-1/images/product-detail.png), and [related flavours](improvements-stage-1/images/more-like-this.png). Use the supplied [hero photo](../public/hero/hero-img.jpeg), the established [footer](design/references/shared-navigation-and-interaction-components.png), and the [Brand Assets panel](design/references/brand-assets.png) for the favicon.

## User stories

| Development role | Ticket filename | Prompt log filename |
| --- | --- | --- |
| Products & Cart (P) | `products.md` | `products.md` |
| Orders (O) | `orders.md` | `orders.md` |
| Account (A) | `account.md` | `account.md` |

### Products & Cart (P)

**P1. Browse and filter all flavours**

As a shopper, I want to filter crisps by flavour category, so that I can find flavours I want to try.

- [ ] The **Alla smaker** catalogue shows product cards with name, image, and price and offers **Sött & Salt**, **Hett**, **Syrligt**, **Umami**, and **Vilda Kort**. Counts may vary. Each product belongs to one category.
- [ ] Selecting multiple categories shows products from any selected category. **Alla produkter** clears the selection.
- [ ] A selection with no matches shows an empty message and offers **Alla produkter**.

**P2. See a product**

As a shopper, I want to see the details of a flavour, so that I can decide whether to try it.

- [ ] A product page shows its name, image, flavour description, category, price, and **Lägg i varukorg**.
- [ ] An unknown product URL returns `404` and shows a link to **Alla smaker**.

**P3. Find my way around the shop**

As a shopper, I want to read about the brand and its flavours, so that I know where to start browsing.

- [ ] The five main navigation links open their named destinations. **Vår historia** explains why the shop sells unexpected flavours.
- [ ] **Smakguiden** describes all five categories and links each to the catalogue with that category selected.
- [ ] A catalogue link with only an unknown category shows all products.

**P4. Build and edit a cart**

As a shopper, I want to add crisps and change my cart, so that I can choose what to order.

- [ ] Add the same product twice to see one line with quantity two. Change its quantity and see the subtotal and navigation cart count update, then remove the line.
- [ ] Reload or sign in in the same browser and see the same products and quantities.
- [ ] Opening the cart or checkout removes unavailable products from the saved cart and shows a Swedish notice. An empty cart offers a link to **Alla smaker** and disables checkout.
- [ ] `GET /api/cart?productId=abc`, or any `productId` that isn't a whole number, returns `400` and reads no products.

**P5. Discover featured flavours on the landing page (Stage 2)**

As a shopper, I want a short introduction and a changing selection of flavours, so that I can find something to try before browsing the whole shop.

- [ ] `/` shows the supplied hero photo with **Krispa utanför ramarna.**, a subheading and supporting copy, **Börja krispa**, and a rolling banner based on **Vår historia**. **Börja krispa** leads to the featured selection. **Se alla smaker** opens `/produkter`.
- [ ] Each fresh load draws up to four distinct featured flavours at random from the full assortment. Adding an item to the cart leaves the current selection in place. Two loads can draw the same flavours.
- [ ] When the assortment is empty, the hero and **Se alla smaker** are still available and no product cards appear.

**P6. Browse the catalogue on a tablet and follow existing category links (Stage 2)**

As a shopper, I want the catalogue and its filters to fit my screen and old category links to keep working, so that I can browse the flavours I chose.

- [ ] `/produkter` shows up to three cards per row on a tablet where space permits. Cards share the full width under the heading, at most four per row, and fit without horizontal scrolling. The filter pills wrap, remain usable, and retain multi-select and **Alla produkter**.
- [ ] The count reflects the current results, for example **5 smaker** for five matches. The sentence **Välj en eller flera kategorier. Alla produkter rensar filtreringen.** is gone.
- [ ] Opening an existing `/?kategori=…` link lands on `/produkter` with every supplied category selection carried over. **Smakguiden** category links and product category breadcrumbs go directly to the filtered catalogue.
- [ ] A filter selection with zero matches shows the empty-results message and a working **Alla produkter** reset.

**P7. Compare a flavour and find related flavours (Stage 2)**

As a shopper, I want to know what a flavour contains and tastes like and see other flavours I might like, so that I can choose a bag with confidence.

- [ ] A product detail page shows its description, its own ingredient list and taste profile, and its own preset whole-star rating and review count. Cards and details show the same values. For example, cards show **★ (4) · 12 recensioner** and details show **★★★★☆ · 12 recensioner** with the accessible rating **4 av 5 stjärnor**.
- [ ] **Frakt & färskhet** shows **Förvara påsen torrt och svalt.** and **49 kr** shipping below **350 kr**, with free shipping from **350 kr**.
- [ ] **Tillbaka** returns to the homepage or catalogue the shopper opened the product from. A filtered catalogue returns with its selections intact. Opening a product directly gives **Alla smaker** as the fallback.
- [ ] **Mer knas åt folket** shows up to four other flavours. Same-category products come first, and other flavours fill remaining spaces when available. The current product is excluded.
- [ ] An unknown product URL returns `404`, shows **Smaken finns inte**, and links to **Alla smaker**.

**P8. Add bags from cards and product details (Stage 2)**

As a shopper, I want to add bags where I discover them and see that the add worked, so that I can keep browsing.

- [ ] On catalogue, featured and related product cards, each press of the separate `+` button adds one bag without opening the product page. The product link still opens the details.
- [ ] On a product detail page, use `−` and `+` to choose a quantity and **Lägg i varukorg** to add it. The selector resets to one after the add.
- [ ] Each add updates the cart badge and shows **Smaken säkrad** beside the control. A card add briefly animates the `+` button and the badge. A detail add briefly animates the badge. With reduced motion enabled, the count and text confirmation still update.
- [ ] At quantity one, the detail page’s `−` control is disabled. The selection cannot fall below one, and changing the selection leaves the cart untouched until the shopper adds it.

**P9. Reach cart controls at narrow widths (Stage 2)**

As a shopper, I want the cart controls and bill to stay readable on a tablet, so that I can edit my order before checkout.

- [ ] **Ta bort** sits below each product name and remains visible and usable at tablet widths. When the line gets too narrow, the quantity controls and line price move below the product details.
- [ ] **Notan** has clear spacing from the **Varukorg** heading and its underline. When the two columns get too narrow, the bill follows the cart lines without covering any controls.
- [ ] Removing the last line shows the existing empty-cart message, links to **Alla smaker**, and disables checkout.

**P10. Navigate the storefront on mobile (Stage 2)**

As a shopper, I want the menu, cart and navigation links to be easy to reach, so that I can find my way around the shop on any device.

- [ ] On mobile, the wordmark, cart and badge remain visible. The hamburger opens a menu with **Alla smaker**, **Vår historia**, **Smakguiden** and the account link. Each opens its named destination. Pressing Escape dismisses an open menu and returns focus to its button.
- [ ] The active section has a pink underline, including **Alla smaker** on product details. Hovering over buttons and navigation links uses colour or background changes without adding an underline. Keyboard focus remains visible.
- [ ] Every page has the shared footer with the wordmark, tagline, **Alla smaker**, **Vår historia**, **Smakguiden**, the account link, and copyright. The browser tab shows the cobalt notched **K** on cream.

**P11. Recover from a slow, failed or missing page (Stage 2)**

As a shopper, I want to know when a page is loading and how to recover if it fails, so that I can continue shopping.

- [ ] A slow page load shows a shared Swedish loading state. Existing cart, checkout and form messages keep their context.
- [ ] An unexpected page error shows a shared Swedish error state with a retry action.
- [ ] An unknown storefront URL returns `404`, shows a branded Swedish message and links to **Alla smaker**. An unknown product keeps its specific message and `404` status from P7.

**P12. Search the flavours (Stage 2: Algolia)**

As a shopper, I want to search for a flavour by name, taste or ingredient, so that I can find what I'm craving without browsing every category.

- [ ] Every storefront page has a search field in the header, and in the mobile menu on mobile. `/kassa` and the pages under it, including the confirmation, have none. The field takes at most 50 characters. An empty or space-only search can't be submitted, and opening `/sok` with no or a blank `q` redirects to `/produkter`.
- [ ] Searching `mango` opens `/sok?q=mango` with **Sökresultat för "mango"**, the number of matching flavours, and **Mangohetta** among the cards. The search field keeps the term. Cards show the same price and sold-out state as the catalogue. Search matches name, category, taste profile, description and ingredients, ranked in that order.
- [ ] `/sok?q=potatis` shows eight cards and **Sida 1 av 2**. **Nästa** opens `/sok?q=potatis&page=2` with the other eight and **Sida 2 av 2**. **Föregående** is disabled on the first page and **Nästa** on the last, and both keep `q`.
- [ ] A search without matches shows **Inga smaker matchade "…".** and a link to **Alla smaker**, with no page controls.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1 of the same search.
- [ ] **Tillbaka** on a product opened from search returns to the same `/sok?q=…&page=…`.
- [ ] With a wrong Algolia key, `/sok` shows **Sökningen krånglar just nu. Bläddra bland alla smaker istället.** and a link to **Alla smaker**. The catalogue, product pages, cart and checkout still work.

**P13. See when a flavour is sold out (Stage 2: Algolia)**

As a shopper, I want to see which flavours are sold out before I add them, so that I don't fill my cart with bags I can't buy.

- [ ] A flavour with no available bags shows **Slutknaprad – snart tillbaka!** on its catalogue, featured, related and search cards and on its product page. Available bags are stock minus the bags in orders pending payment, as in O4.
- [ ] A sold-out flavour's card `+` and **Lägg i varukorg** are disabled, and the cart badge doesn't change.
- [ ] When the pending order holding a flavour's last bags is cancelled, the flavour is available again on the next page load.
- [ ] A flavour with available bags keeps its add controls. Choosing more bags than are available is stopped at checkout as in O4, and the cart is unchanged.

**P14. Choose from more flavours (Stage 2: Algolia)**

As a shopper, I want a wider assortment, so that there is always a new flavour to try.

- [ ] **Alla smaker** shows **16 smaker**: the five current flavours and the eleven [new flavours](#product-content-for-p14), each in its listed category, at **49 kr**. Each category shows three flavours, and **Vilda Kort** shows four.
- [ ] Each new product page shows its own description, ingredients, taste profile and preset rating from the table, and offers **Lägg i varukorg**. Each new flavour has 25 bags in stock.
- [ ] Lönnsmäll, Mangohetta and Misomagi show their own photo. The other eight new flavours show a shared placeholder image without text until their photo exists.

**P15. Keep search in step with stock (Stage 2: Algolia)**

As a shopper, I want search to hold the same stock as the shop, so that search never shows bags that are already sold.

- [ ] After paying with the test card, each ordered flavour's record in the Algolia dashboard shows the same lowered stock as the database.
- [ ] Sending the same signed completed-payment call again leaves the Algolia record unchanged.
- [ ] With a wrong Algolia write key, payment still completes. The webhook logs the error and returns `200`, and the order is paid with its stock lowered. Running the indexing command (`npm run search:index`) then brings Algolia back in step with the database.

**P16. See when a flavour is running out (Stage 2: Improvements)**

As a shopper, I want to see which flavours have only a few bags left, so that I can grab them before they are gone.

- [ ] A flavour with 1–4 available bags shows **Fåtal kvar!** on its catalogue, featured, related and search cards. Available bags are stock minus the bags in orders pending payment, as in P13.
- [ ] Its product page shows **Fåtal kvar!** beside **Lägg i varukorg**, where **Slutsåld** shows for a sold-out flavour.
- [ ] A flavour with 5 or more available bags shows no such label. A sold-out flavour keeps **Slutknaprad – snart tillbaka!** from P13 and never shows **Fåtal kvar!**.

**P17. See which cart lines have too few bags (Stage 2: Improvements)**

As a shopper, I want the cart to tell me when I want more bags than are left, so that I can fix my order before checkout.

- [ ] `GET /api/cart` returns each product's available bags. A cart line with more bags than are available shows **Endast X påsar kvar i lager.** beside the product in `/varukorg`, for example **Endast 2 påsar kvar i lager.**, or **Slutknaprad – snart tillbaka!** when none are left.
- [ ] The line keeps the shopper's quantity, and **Till kassan** is disabled while any line has too many bags. Lowering the quantity to the available bags, or removing the line, removes the warning, enables **Till kassan** and updates the totals.
- [ ] A line with as many bags as are available, or fewer, shows no warning.
- [ ] A product that no longer exists is still removed with the notice from P4.

**P18. Browse the catalogue in pages (Stage 2: Improvements)**

As a shopper, I want the catalogue split into pages, so that I can look through the flavours a few at a time.

- [ ] `/produkter` shows eight cards per page. **Nästa** opens `/produkter?page=2` and shows **Sida 2 av 2** for the 16 flavours, with the same **Föregående**, **Sida X av Y** and **Nästa** as `/sok`. **Föregående** is disabled on the first page and **Nästa** on the last.
- [ ] Changing pages keeps the selected categories. Changing the filter opens page 1 of the new selection. The count shows every matching flavour, for example **16 smaker** on both pages.
- [ ] **Tillbaka** on a product opened from the catalogue returns to the same page and filter.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1 with the same filter. A filter without matches shows the empty message from P6 and no page controls.

**P19. Read clearer headings in the guide and search (Stage 2: Improvements)**

As a shopper, I want short, clear headings, so that I see at once where I am and what I searched for.

- [ ] `/smakguiden` shows **Fem världar. Massor av krisp.** at the bottom right of its heading section, in the position and style of **Oväntad smak. Oblygt krisp.** on `/produkter`. The longer introduction is gone.
- [ ] On `/sok`, the search term in **Sökresultat för "…"** is lime green with the dark offset shadow of the hero heading on `/`.
- [ ] A search without matches still shows **Inga smaker matchade "…".** and a link to **Alla smaker**.

#### Product content for P7

Use the following Swedish copy for the five products in the current assortment. The ingredient lists, star ratings and review counts are fictional prototype data.

| Flavour | Description | Ingredients | Taste profile | Stars (out of 5) | Review count |
| --- | --- | --- | --- | --- | --- |
| Jordgubbsstök | Jordgubben tog med sig rosépeppar på picknick. Havssaltet dök upp oinbjudet. | Potatis, rapsolja, jordgubbspulver, havssalt, rosépeppar. | Bärsött först, en nypa salt och ett blommigt pepprigt avslut. | 5 | 127 |
| Limelarm | Lime rycker upp dig ur soffan. Rökt chili ser till att du håller dig vaken. | Potatis, rapsolja, limepulver, rökt chili, havssalt. | Frisk limesyra först. Sedan kommer röken och hettan hänger kvar. | 4 | 84 |
| Dilldans | Dillgurkan bjuder upp till dans. Senapen trampar dig lite på tårna. | Potatis, rapsolja, gurkpulver, ättikspulver, dill, senapspulver, salt. | Syrligt som lagen i gurkburken, med frisk dill och ett skarpt senapsbett. | 3 | 56 |
| Tryffeltrubbel | Tryffeln dök upp i finkläder. Den svarta vitlöken åt upp alla snittar. | Potatis, rapsolja, torkad svart vitlök, havssalt, torkad svart tryffel. | Jordig tryffel, djup umami och en rund sötma från svart vitlök. | 2 | 31 |
| Kakaokrisp | Kakaon trodde att det var efterrätt. Potatisen hade andra planer. | Potatis, rapsolja, kakaopulver, havssalt. | Rostad kakao med tydlig beska, salt krisp och ett torrt avslut. | 1 | 19 |

#### Product content for P14

Use the following Swedish copy for the eleven new flavours. Each costs **49 kr** and starts with 25 bags. The ingredient lists, star ratings and review counts are fictional prototype data. Lönnsmäll, Mangohetta and Misomagi use their existing photos. The others use the shared placeholder until a photo exists.

| Flavour | Category | Description | Ingredients | Taste profile | Stars (out of 5) | Review count |
| --- | --- | --- | --- | --- | --- | --- |
| Lönnsmäll | Sött & Salt | Lönnsirapen kom in med dunder och brak. Flingsaltet höll sig lugnt i bakgrunden. | Potatis, rapsolja, lönnsirapspulver, farinsocker, flingsalt. | Karamelliserad lönnsötma först, sedan en ren saltighet som håller emot. | 4 | 68 |
| Kolabalik | Sött & Salt | Smörkolan smet in bakvägen. Flingsaltet ställde till med kalas. | Potatis, rapsolja, kolapulver, smörpulver, flingsalt. | Smörig kola och rostad sötma, avrundat med krispigt flingsalt. | 5 | 91 |
| Mangohetta | Hett | Mangon trodde att den skulle på semester. Habaneron hade bokat bastu. | Potatis, rapsolja, mangopulver, habanero, limepulver, havssalt. | Fruktig mango först, sedan en habanerohetta som växer för varje chips. | 4 | 73 |
| Kimchikaos | Hett | Kimchin jäste i tre veckor. Gochugarun väntade inte en sekund. | Potatis, rapsolja, kimchipulver, gochugaru, vitlökspulver, havssalt. | Syrlig jäst kål först, sedan en rund chilihetta och vitlök. | 3 | 38 |
| Rabarberbråk | Syrligt | Rabarbern skulle bara smaka lite. Nu bråkar den med havssaltet om vem som vann. | Potatis, rapsolja, rabarberpulver, citronsyra, havssalt. | Kärv rabarbersyra som drar ihop munnen, följd av rent salt. | 4 | 29 |
| Surkålskalas | Syrligt | Surkålen bjöd in till fest. Kumminen kom först och gick sist. | Potatis, rapsolja, surkålspulver, ättikspulver, kummin, havssalt. | Mjölksyrad kål, skarp ättika och varm kummin i avslutet. | 2 | 17 |
| Misomagi | Umami | Misopastan trollade fram djupet. Sesamen var assistent och tog alla applåder. | Potatis, rapsolja, misopulver, rostad sesam, sojapulver, havssalt. | Salt och fyllig umami med rostad sesam och en mild jäst sötma. | 5 | 42 |
| Svampsvammel | Umami | Karljohanssvampen pratade om skogen hela kvällen. Timjanen nickade artigt. | Potatis, rapsolja, karljohanssvamp, lökpulver, timjan, havssalt. | Jordig svamp och rostad lök, med örtig timjan som lyfter. | 4 | 52 |
| Lakritschock | Vilda Kort | Hallonet trodde att det var lördagsgodis. Saltlakritsen hade andra planer. | Potatis, rapsolja, hallonpulver, lakritsextrakt, salmiak, havssalt. | Syrligt hallon först, sedan tar saltlakritsen över och stannar länge. | 3 | 47 |
| Kaffekrasch | Vilda Kort | Espresson kraschade in på frukosten. Kardemumman försökte rädda situationen. | Potatis, rapsolja, espressopulver, kardemumma, rårörsocker, havssalt. | Rostad kaffebeska, kryddig kardemumma och en lätt sötma. | 2 | 24 |
| Sillröra | Vilda Kort | Vår julsmak. Sillen smet ut ur burken och tog med sig gräddfilen och gräslöken. | Potatis, rapsolja, sillpulver, gräddfilspulver, gräslök, havssalt. | Söt inlagd sill, syrlig gräddfil och frisk gräslök, som på julbordet. | 3 | 12 |

### Orders (O)

**O1. Enter delivery details and see the total**

As a shopper, I want to enter fictional delivery details and see the full cost, so that I can review the order before placing it.

- [ ] Opening `/kassa` with an empty cart shows an empty state and a link to **Alla smaker**.
- [ ] A non-empty checkout asks for name, email, phone, street address, postcode, and city. Signed-in checkout uses the account email and displays it in the form.
- [ ] Signed-in checkout fills in name, phone, street address, postcode, and city from the customer's own saved profile. If the customer has no profile, those fields remain available for entry.
- [ ] The form accepts fictional details, Swedish mobile and landline formats with `0`, `+46`, or `0046` and common spacing, and a five-digit postcode with or without a space after the third digit.
- [ ] Checkout shows the subtotal, shipping, and total before submission. A `349 kr` subtotal shows `49 kr` shipping and a `398 kr` total. Shipping is free from `350 kr`.
- [ ] Invalid contact or delivery details show Swedish errors by the affected fields. Submitting them returns `400` and creates no order.

**O2. Place an order as a guest or signed-in customer**

As a shopper, I want to place an order and see what I ordered, so that I know checkout completed.

- [ ] A valid guest or signed-in submission returns `201` and opens payment (O4). After payment, confirmation shows the order number, products, quantities, shipping, total, and contact and delivery details (O5). The cart clears when the confirmation page opens.
- [ ] Guests can order with any valid email, including one used by an account. The order stays a guest order. Signed-in orders belong to the customer verified by the server.
- [ ] Guest checkout shows **Har du redan ett konto? Logga in för att spara din beställning i din orderhistorik.** Choosing **Logga in** preserves the cart and form entries. On return, preserved contact and delivery entries take precedence over saved defaults. The email field displays the verified account email as in O1.
- [ ] A signed-in customer can edit contact and delivery details for the current order. The order stores the submitted details and verified account email as a snapshot. Ordering leaves the saved profile unchanged, and later profile changes do not alter previous orders.
- [ ] Changing client-provided prices or shipping amounts has no effect on the confirmation total. The server uses current database prices and the shipping rule from O1.
- [ ] A successful submission saves the order and every item in one transaction. If an item write fails, no part of the order is saved.
- [ ] Each of these submissions returns `400` and creates no order or order items: an empty item array, a missing, invalid, unknown, or duplicate product ID, or a zero, negative, or non-integer quantity.

**O3. Read the demo notice and checkout summary (Stage 2)**

As a shopper, I want the demo instructions and price summary to be clear, so that I know what information to enter and what happens when I place an order.

- [ ] The checkout form and order confirmation show the demo notice. Its Stage 2 text is set in O4, which replaces the earlier no-payment notice and Swish icon.
- [ ] **Ditt kap** has clear spacing from the **Kassa** heading and its underline. On narrow screens the summary sits below the contact and delivery section and above the submit button.
- [ ] Submitting invalid delivery details shows the existing Swedish field errors and keeps the checkout form and demo notice visible. The submission creates no order.

**O4. Pay for my order with a test card (Stage 2: Stripe)**

As a shopper, I want to pay by card inside the checkout, so that I can complete my order without leaving the shop.

- [ ] Submitting valid details with **Till betalning** returns `201` and saves the order as pending payment, priced from the database. Stripe's embedded payment form replaces the contact and delivery form in `/kassa`. **Ditt kap** stays visible with **Vi håller dina påsar i 30 minuter.**
- [ ] The demo notice in checkout and confirmation reads **Detta är en demobutik med Stripes testläge. Betala med testkortet 4242 4242 4242 4242, valfritt framtida datum och valfri CVC.** and still asks for fictional contact and delivery details. The Swish icon and the teacher invoice line are gone.
- [ ] Stripe shows the same products and quantities as **Ditt kap**, a **Frakt** line when shipping applies, and the same total. Paying with `4242 4242 4242 4242` opens `/kassa/bekraftelse`.
- [ ] Leaving or reloading `/kassa` before paying keeps the cart. Reloading shows the form again, and submitting it starts a new order.
- [ ] Ordering more bags than are available returns `400` and creates no order. Available bags are stock minus the bags in orders pending payment. Checkout names each affected flavour, for example **Kakaokrisp är slutknaprad just nu, men den kommer snart tillbaka. Ta bort den eller minska antalet i varukorgen för att fortsätta.**, links to `/varukorg`, and leaves the cart unchanged.
- [ ] When Stripe can't be reached, the submission returns `503`, shows **Betalningen är inte tillgänglig just nu. Försök igen om en stund.**, cancels the new order, and keeps the form and cart.

**O5. See my payment status (Stage 2: Stripe)**

As a shopper, I want a confirmation page that shows whether my payment has gone through, so that I know my order is placed.

- [ ] For a paid order, `/kassa/bekraftelse?session_id=…` shows the order number, products, quantities, shipping, total, and contact and delivery details.
- [ ] While the payment is pending, the page shows **Det prasslar i kassan…** and **Stripe knaprar fortfarande på din betalning. Tryck på Uppdatera om en liten stund.** **Uppdatera** reloads the page. Opening or reloading the page never changes the order's status.
- [ ] Opening the page clears the cart.
- [ ] A signed-in order's page opens only for its signed-in owner. A guest order's page opens only in the browser that started its payment, for seven days, including **Uppdatera** and the automatic checks. An unknown or malformed session ID, another customer's order, or a guest order opened in another browser or after its seven days, returns `404`.

**O6. Count an order as paid only when Stripe confirms it (Stage 2: Stripe)**

As a shopper, I want my order to become paid only when Stripe confirms the payment, so that the shop never sells bags it doesn't have or charges me twice for the same order.

- [ ] A signed completed-payment call to `POST /api/webhooks/stripe` returns `200`. It marks the order paid and lowers each product's stock by its ordered quantity in one transaction. It then sends the order confirmation and the new stock to search, once each.
- [ ] Sending the same signed call again returns `200` and changes nothing. There is no second stock reduction, email or search update.
- [ ] A call with a missing or invalid signature returns `400` and changes no order or stock.
- [ ] A signed expired-session call returns `200` and cancels the order if it is still pending. Its bags become available again. A paid order stays paid.
- [ ] If sending the confirmation or the search update fails, the error is logged, the other step still runs, and the call returns `200`.
- [ ] Other Stripe events return `200` and change nothing.

**O7. Count only matching payments as paid (Stage 2: Improvements)**

As a shopper, I want an order to become paid only when Stripe reports the right amount as paid, so that no order is marked paid by mistake.

- [ ] A signed completed-payment call whose payment status is paid, in SEK, with the order's saved total (lines plus shipping) marks the order paid as in O6.
- [ ] A signed completed-payment call whose payment status isn't paid, or whose currency or amount doesn't match the saved order, returns `200`, logs the error and changes nothing: the order stays pending, its stock is unchanged, and no email or search update is sent. The order is cancelled when its session expires, as in O6.

**O8. See my payment confirmed without pressing Uppdatera (Stage 2: Improvements)**

As a shopper, I want the confirmation page to notice my payment by itself, so that I don't have to keep reloading.

- [ ] While the payment is pending, `/kassa/bekraftelse` shows a small loading indicator labelled **Kollar betalningen…** and checks the order again every two seconds. As soon as the webhook has marked the order paid, the page shows the paid confirmation from O5 without a press on **Uppdatera**.
- [ ] A new check never starts before the previous one is done. The checks stop after 30 seconds, when the order is no longer pending, or when the shopper leaves the page. The indicator then disappears and **Uppdatera** still reloads the page.
- [ ] Checking never changes the order's status. An unknown session still returns `404`, as in O5.

**O9. Fix too many bags in checkout (Stage 2: Improvements)**

As a shopper, I want checkout to show which flavours have too few bags, so that I can adjust my cart before paying.

- [ ] A product in **Ditt kap** with more bags than are available shows **Endast X påsar kvar i lager.**, or **Slutknaprad – snart tillbaka!** when none are left, as in P17. **Till betalning** is disabled while any product has too many bags, and the cart keeps its quantities.
- [ ] If the stock changes after checkout was shown, submitting returns `400` with each affected product's available bags. Checkout shows the current number beside that product, keeps the O4 instruction and link to `/varukorg`, creates no order and leaves the cart unchanged.

**O10. Fill in a compact checkout form (Stage 2: Improvements)**

As a shopper, I want the contact and delivery form to take less space, so that I can fill it in quickly.

- [ ] In `/kassa`, **E-postadress** and **Telefonnummer** share a row, and so do **Postnummer** and **Ort**. On mobile each field has its own row.
- [ ] **Till betalning** is as wide as its text, not the whole form.
- [ ] Invalid details still show the existing Swedish errors beside the affected fields and return `400`, as in O1.

**O11. Pay in a clear payment layout (Stage 2: Improvements)**

As a shopper, I want the payment step to be easy to read on any screen, so that I can check my order before I enter my card.

- [ ] On mobile, **Ditt kap** sits above Stripe's payment form. On desktop the form and **Ditt kap** sit in two balanced columns.
- [ ] Stripe's form has a border, radius and padding that match the other checkout boxes, with space below its last element before the next section and the footer.
- [ ] Mobile, tablet and desktop widths show no horizontal scrolling, and paying with the test card still opens `/kassa/bekraftelse`.
- [ ] When Stripe can't be reached, checkout still shows the `503` message from O4 and keeps the form.

### Account (A)

**A1. Create an account**

As a guest, I want to create an account, so that I can keep an order history.

- [ ] Register with first name, last name, email, password, phone, street address, postcode, and city. Supabase Auth manages the email and password. The remaining details are saved as a profile linked to the new account. **Konto** opens signed in immediately without waiting for a confirmation email.
- [ ] A password that fails the configured requirements returns `400` and shows a Swedish password error.
- [ ] Registration accepts the Swedish phone and postcode formats listed in O1. A mobile number can be entered as `070 123 45 67`, `+46 70 123 45 67`, or `0046 70 123 45 67`. Invalid required profile details return `400` and show Swedish field errors.

**A2. Sign in and out**

As a returning customer, I want to sign in and out, so that I can choose when my account is accessible in this browser.

- [ ] Correct credentials open **Konto**, or resume checkout when sign-in started there. Signing out shows the guest view of **Konto**.
- [ ] A wrong password returns `401`, shows a Swedish error, and leaves the customer signed out.
- [ ] A sign-in request with no body, or with an email or password that isn't text, returns `400` and leaves the customer signed out.

**A3. View my account and order history**

As a signed-in customer, I want to see my email and past orders, so that I can confirm which account I am using and remember what I tried.

- [ ] `/konto` displays the signed-in customer's email and only their own account orders, newest first. Each shows order number, date, product names, quantities, and original total. Guest orders with the same email and orders owned by other customers stay outside the history.
- [ ] **Konto** greets the signed-in customer with their saved first name, for example **Hej, Alexander!**, and shows **Hej, krispälskare!** if they have no profile. A customer's email is never used to infer their name.
- [ ] An account with no orders shows **Du har inga beställningar än**.
- [ ] Opening `/konto` signed out shows the sign-in view without account or order data.

**A4. Recognize my sign-in state from any page (Stage 2)**

As a shopper, I want the storefront to show whether I am signed in and make sign-out easy to find, so that I can manage my session.

- [ ] A verified signed-in customer sees **Konto** in the header, mobile menu and footer. Each account link opens `/konto`.
- [ ] **Logga ut** sits at the bottom of the signed-in account panel, below **Orderhistorik**. Signing out opens the guest view and updates the shared links to **Logga in**.
- [ ] With no valid session, the shared links show **Logga in** and open the sign-in view of `/konto` without account details or order history.

**A5. See each order's payment status (Stage 2: Stripe)**

As a signed-in customer, I want to see whether each order is paid, so that I know which purchases went through.

- [ ] `/konto` lists every account order newest first, including orders pending payment and cancelled orders. Each shows **Betald**, **Väntar på betalning** or **Avbruten**.
- [ ] Orders placed before payments existed show **Betald**.
- [ ] Opening `/konto` signed out shows the sign-in view without any orders.

**A6. Get my order confirmation by email (Stage 2: Resend)**

As a shopper, I want an email that confirms my paid order, so that I have a record of what I bought and what it cost.

- [ ] After paying with the test card, the email saved on the order receives **Tack för din beställning! Order #…** from **Knas och Krisp**. It greets the contact name and shows the order number, each product with its quantity and line price, shipping, the total and the delivery address, as saved on the order. A signed-in order goes to the account email used at checkout.
- [ ] The order's confirmation send time is saved when the email is sent. Sending the same signed completed-payment call again sends no second email and leaves the send time unchanged.
- [ ] With a wrong Resend key, payment still completes. The webhook logs the error and returns `200`, the order is paid with its stock lowered, and no send time is saved.

**A7. Send my order confirmation again (Stage 2: Resend)**

As a signed-in customer, I want to send an order's confirmation to my inbox again, so that I can find it when the first email is lost.

- [ ] Each **Betald** order in `/konto` has **Skicka bekräftelsen igen**. Orders that show **Väntar på betalning** or **Avbruten** have none. While sending, the button shows **Skickar…** and is disabled. Then **Bekräftelsen är på väg till din inkorg.** appears beside that order, and the email from A6 goes to the email saved on the order.
- [ ] Pressing it within a minute of the order's last confirmation, including the automatic one, returns `429`, shows **Du fick nyss en bekräftelse. Vänta en minut och försök igen.** and sends nothing.
- [ ] `POST /api/confirmation-emails` returns `401` when signed out and `404` for an unknown order, another customer's order, or an order that isn't paid, and sends nothing. The button then shows **Det gick inte att skicka bekräftelsen.**
- [ ] With a wrong Resend key, the call returns `503`, shows **Mejlet krånglar just nu. Försök igen om en stund.**, and leaves the send time unchanged.

**A8. Open the admin panel (Stage 2: Admin)**

As the shop's admin, I want an admin area that only admins can open, so that sales and stock stay private.

- [ ] Signed in as an admin, `/konto` shows **Admin**, which opens `/admin`. A signed-in customer's `/konto` has no **Admin** link.
- [ ] `/admin`, `/admin/ordrar` and `/admin/lager` share a menu with **Översikt**, **Orderingång** and **Lager**, each opening its page.
- [ ] Opening any admin page signed out redirects to the sign-in view of `/konto`. A signed-in customer sees **Ingen åtkomst** and no admin data.

**A9. Restock flavours from suppliers (Stage 2: Admin)**

As the admin, I want to see each flavour's stock and register purchases from suppliers, so that sold-out flavours can be sold again.

- [ ] `/admin/lager` lists every flavour with **Inköpspris**, **I lager**, **Reserverade** (bags in orders pending payment), **Tillgängliga**, and **Slut** when no bags are available.
- [ ] Under **Nytt inköp**, the admin chooses **Leverantör** and **Smak**, enters **Antal påsar** from 1 to 1000, and presses **Registrera inköp**. **Inköpet är registrerat.** appears, the flavour's stock rises by that number, and the purchase tops **Senaste inköp**, the latest ten, with date, supplier, flavour, bags and cost at the flavour's purchase price. A sold-out flavour can be bought in the shop again.
- [ ] After the purchase, search holds the flavour's new stock. With a wrong Algolia write key, the purchase is still saved and the error is logged.
- [ ] `POST /api/admin/purchases` with 0 bags, or an unknown supplier or flavour, returns `400`, shows **Kontrollera leverantör, smak och antal.** and changes nothing. It returns `401` when signed out and `403` for a signed-in customer.

**A10. See incoming orders (Stage 2: Admin)**

As the admin, I want to see every order and its status, so that I know what has come in.

- [ ] `/admin/ordrar` lists every order newest first, guest and account orders alike, with order number, date, contact name, email, **Gäst** or **Konto**, **Betald**, **Väntar på betalning** or **Avbruten**, and the total from its saved lines and shipping.
- [ ] Nothing on the page changes an order.
- [ ] A signed-in customer opening `/admin/ordrar` sees **Ingen åtkomst** and no orders.

**A11. Follow revenue and gross profit (Stage 2: Admin)**

As the admin, I want the revenue and gross profit of paid orders, so that I know whether the shop makes money.

- [ ] `/admin` shows **Omsättning**, all paid orders' lines plus shipping, **Betalda ordrar**, their number, and **Bruttovinst**, the sum over paid orders' lines of (price − purchase price) × bags, without shipping. Orders pending payment and cancelled orders don't count. The figures cover all time.
- [ ] Each new order line saves its flavour's purchase price at payment start, and orders from before the admin panel get the flavour's purchase price. A paid test order raises **Omsättning** by its total and **Bruttovinst** by its lines' profit.
- [ ] A signed-in customer opening `/admin` sees **Ingen åtkomst** and no figures.

**A12. Leave no cart behind when I sign out (Stage 2: Improvements)**

As a signed-in customer, I want signing out to empty the cart, so that the next person in this browser doesn't see or buy my products.

- [ ] Signed in, add two bags and press **Logga ut**. The cart badge shows nothing and `/varukorg` shows the empty cart. Signing in again doesn't bring the bags back.
- [ ] A guest who signs in keeps the cart, as in P4 and O2.
- [ ] If signing out fails, the customer stays signed in and the cart is unchanged.

**A13. Page through my order history (Stage 2: Improvements)**

As a signed-in customer, I want my order history split into pages, so that the account page stays short.

- [ ] `/konto` shows five orders per page, newest first, with **Föregående**, **Sida X av Y** and **Nästa** as on `/sok`. **Nästa** opens `/konto?page=2`, and reloading stays on that page.
- [ ] Each order keeps its status, and **Skicka bekräftelsen igen** works on every page, as in A5 and A7.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1. An account with no orders shows **Du har inga beställningar än** and no page controls.

**A14. Page through incoming orders (Stage 2: Improvements)**

As the admin, I want incoming orders split into pages, so that the list stays readable as orders come in.

- [ ] `/admin/ordrar` shows twenty orders per page, newest first, with **Föregående**, **Sida X av Y** and **Nästa**. **Nästa** opens `/admin/ordrar?page=2`, and reloading stays on that page.
- [ ] A `page` that isn't a whole number from 1, or that is past the last page, shows **Den sidan finns inte.** and a link to page 1.
- [ ] A signed-in customer opening `/admin/ordrar?page=2` sees **Ingen åtkomst** and no orders, as in A10.

**A15. Use a compact account page (Stage 2: Improvements)**

As a signed-in customer, I want the account details and menu to take only the space they need, so that I can see my orders at once.

- [ ] On `/konto`, the account panel with the greeting, email and quick menu is only as tall as its content and keeps the same height however many orders there are. In the two-column layout it starts level with the first order card. There is clear space between the email and quick links.
- [ ] **Logga ut** sits at the bottom of the account panel, below the quick links, as in A4.
- [ ] The page fits mobile, tablet and desktop widths without horizontal scrolling. Opening `/konto` signed out still shows the sign-in view without account data, as in A3.

**A16. See the sign-in campaign (Stage 2: Improvements)**

As a guest, I want the sign-in page to show a flavour, so that it feels like the rest of the shop.

- [ ] The signed-out `/konto` shows the Lönnsmäll product photo instead of the illustration.
- [ ] **Dina** in the campaign heading has the dark offset shadow of **utanför** in the hero on `/`.
- [ ] A signed-in customer's `/konto` shows no campaign.

## The API

| Method | Route | What it takes | Who may call it | Status codes |
| --- | --- | --- | --- | --- |
| GET | `/api/cart` | Repeated `productId` query values, each a whole number, validated with Zod, or none for an empty cart. | Everyone | `200` with matching products, each with its available bags, and unavailable IDs. `400` when a `productId` isn't a whole number. |
| POST | `/api/orders` | `items` and `contact` as defined below, validated with Zod. | Everyone | `201` with `{ orderNumber, clientSecret }` once the order is saved as pending and its Stripe session exists. A guest order's `201` also sets its access cookie (O5). `500` with no order created when the server has no guest access secret. `400` with no order or items created for invalid contact details, an empty item array, missing, invalid, unknown, or duplicate product IDs, zero, negative, or non-integer quantities, or more bags than are available, then with each affected product's available bags. `503` when Stripe can't be reached. The new order is then cancelled. |
| POST | `/api/webhooks/stripe` | Stripe's raw event body and its `Stripe-Signature` header. | Stripe | `200` after handling a completed or expired Checkout Session, refusing a completed session whose payment status, currency or amount doesn't match the order, or ignoring any other event. `400` for a missing or invalid signature. `500` when marking the order paid and lowering stock fails, so Stripe tries again. |
| POST | `/api/confirmation-emails` | `{ orderNumber }`, validated with Zod. | Signed-in customers | `200` once the email is sent and its send time saved. `400` for an invalid body. `401` when signed out. `404` for an unknown order, another customer's order or an order that isn't paid. `429` when the order's last confirmation was sent less than a minute ago. `503` when Resend can't be reached or refuses the email. |
| POST | `/api/admin/purchases` | `{ supplierId, productId, quantity }`, validated with Zod. `quantity` is a whole number from 1 to 1000. | Admins | `201` with `{ purchaseId, stock }` once the purchase is saved and the flavour's stock raised. `400` for an invalid body or an unknown supplier or flavour, with nothing saved. `401` when signed out. `403` for a signed-in customer. |
| POST | `/api/auth/register` | `{ firstName, lastName, email, password, phone, streetAddress, postalCode, city }`, validated with Zod. | Guests | `201` with signed-in session cookies once the profile is saved, `400` for rejected registration input including invalid profile details or a password that fails the configured requirements. |
| POST | `/api/auth/login` | `{ email, password }`, validated with Zod. | Guests | `200` with signed-in session cookies, `400` for a missing body or an email or password that isn't text, `401` for invalid credentials. |
| POST | `/api/auth/logout` | Current session from the request cookies. | Signed-in customers | `204` after sign-out. |

Stage 2 uses these existing API contracts. From the admin panel, `POST /api/orders` also saves each line's purchase price, with no change to what it takes or returns. The admin pages read the database on the server, and only registering a purchase has a Route Handler. Cart additions remain local to the browser. The landing page, catalogue and product pages read product content on the server. Search has no Route Handler: the search field is a plain form that opens `/sok`, and that page asks Algolia on the server through the search adapter. The Stage 2 improvements add no Route Handler: the confirmation page checks a pending payment again by asking the server to render the page anew, and the pages in `/produkter`, `/konto` and `/admin/ordrar` are read on the server from `page`. The final review adds no Route Handler either. Every Route Handler checks its input with Zod, except the Stripe webhook, which checks Stripe's signature, and so do the pages for `page`, `q` and `session_id`. An invalid value gives `400` from a route, **Den sidan finns inte.** on a page with pages, and `404` on `/kassa/bekraftelse`, as for an unknown session (O5).

## Touchpoints

PostgreSQL `bigint` IDs are decimal strings in TypeScript and JSON, including product IDs and order numbers. Money is integer öre. Server Components read the database through `lib/db.ts`. Server writes and browser requests for server data go through Route Handlers. Client Components receive plain data and use the listed APIs. Database access, credentials, and secret keys stay on the server.

Each external service is reached only through its owner's integration adapter, and every call has a timeout. Orders owns the Stripe adapter (`lib/integrations/payment.ts`), Products & Cart owns the Algolia adapter (`lib/integrations/search.ts`), and Account owns the Resend adapter (`lib/integrations/email.ts`). The rest of the app uses the group's own functions and types. An adapter only talks to its service: its caller reads the database and passes the data in, as `syncProductStock` and the indexing command do for search. Only Stripe's publishable key reaches the browser.

Account builds the whole admin panel, including the parts that touch product and order data. Account agrees with Products & Cart before changing `products` or `syncProductStock`, and with Orders before changing `POST /api/orders` or the order tables in `db/setup.sql`.

| Name | Owner | Consumers | Parameters or props | Result and error behaviour | Responsibility |
| --- | --- | --- | --- | --- | --- |
| Product data | Products & Cart | Storefront, Orders | Product IDs for cart and checkout. Category selections or a product slug for browsing. | Current `id`, `name`, and `priceOre` per matching product. A missing row is unavailable. Storefront reads also supply slug, image, description, category, preset rating and review count, with ingredients and taste profile for product details, and whether the flavour is sold out or has few bags left. | Server reads current products. Related and featured selections use the existing assortment. A flavour is sold out when its available bags are 0, and has few bags left (**Fåtal kvar!**) at 1–4. The catalogue reads eight products per page. |
| `SearchForm` | Products & Cart | Shared header, mobile menu (Account) | No props. | A search field and button that open `/sok?q=…` and can't be submitted empty or with only spaces. On `/sok` it shows the current term. | Products builds it as a plain form that works without JavaScript. It is a small Client Component only because the shared layout can't read the URL. Account approves its place in the header and mobile menu. Neither shows it on `/kassa` or the pages under it. |
| Catalogue links | Products & Cart | Shared navigation, footer, Smakguiden, product details, cart, Account, Orders | `/produkter` with optional repeated `kategori` values. | Opens the matching catalogue selection. Legacy filtered homepage links preserve their category values. | Link directly to the catalogue for all **Alla smaker** actions, including empty states and confirmation. |
| `CartItem` and `useCart()` | Products & Cart | Product and cart UI, shared navigation, Orders, sign-out (Account) | `CartItem` is `{ productId: string, quantity: number }`, with a positive integer quantity. Operations are `addItem(productId, quantity?)`, `setQuantity(productId, quantity)`, `removeItem(productId)`, and `clearCart()`. | `items: CartItem[]` with one line per product. `addCount` goes up by one on every add, so `CartBadge` can animate. Each add uses the supplied quantity or one by default. Lookup and checkout results can trigger removal or clearing. | Client shares the cart across pages and persists it in local storage. Account's sign-out calls `clearCart()` after a `204`, and leaves the cart when sign-out fails. |
| `AddToCartButton` | Products & Cart | Product details | `{ productId: string, isSoldOut: boolean, isLowStock: boolean }` | Renders the quantity selector and **Lägg i varukorg**. Adds the selected quantity, resets to one, and shows **Smaken säkrad**. When the flavour is sold out, the controls are disabled and **Slutsåld** shows beside them. When it has 1–4 available bags, **Fåtal kvar!** shows in the same place. | Client uses the same cart as the card `+` action. |
| `CartBadge` | Products & Cart | Shared navigation | No props. | Shows the sum of cart quantities. Animates briefly when a shopper adds a product, with reduced-motion support. | Client |
| Cart product lookup | Products & Cart | Cart and checkout UI (Orders) | `GET /api/cart` with repeated `productId` values. | `{ products: [{ id, name, priceOre, availableQuantity }], unavailableProductIds: string[] }`. `availableQuantity` is the product's available bags, stock minus the bags in `pending` orders. `400` with `{ error }` when a `productId` isn't a whole number, which the cart and checkout show as a failed lookup. The UI removes unavailable lines from the saved cart and informs the shopper. | Route Handler reads product data. Client reconciles cart contents. `/varukorg` (Products & Cart) and `/kassa` (Orders) compare each line's quantity with `availableQuantity`, show **Endast X påsar kvar i lager.** or the sold-out text, and disable the way on while a line has too many bags. |
| Shipping rule | Orders | Product details, cart, checkout | Subtotal in öre. | `49 kr` below `350 kr` and free shipping from `350 kr`. | Product details display the same shipping rule used to calculate cart and order totals. |
| `getCurrentUser()` | Account | Orders, account page, shared header and footer | Current request cookies. | `{ id, email }` from verified Supabase Auth identity, or `null` when no valid session exists. Shared navigation renders **Konto** or **Logga in** from this state. | Server verifies identity. Shared navigation uses only the sign-in state. Standard Supabase Auth manages sessions. |
| `getCustomerProfile(userId)` | Account | Account page, Orders | Auth user ID from `getCurrentUser()` on the server. | `{ firstName, lastName, phone, streetAddress, postalCode, city }`, or `null` if the customer has no profile. | Server reads the row owned by the verified customer. Account uses the first name for the greeting. Orders uses saved fields as checkout defaults and uses the verified identity for email. |
| Order creation and payment start | Orders | Checkout UI, Products & Cart | `items: CartItem[]` and `contact: { name, email?, phone, streetAddress, postalCode, city }`. Email is required for guests. | `201` with `{ orderNumber, clientSecret }`. `400` returns `{ error, fieldErrors?, unavailableProductIds?, soldOutProductIds?, availableQuantities? }`, where `availableQuantities` maps each product ID in `soldOutProductIds` to its available bags. `503` returns `{ error }`. | The Route Handler validates with Zod, rejects duplicate IDs, uses verified identity for signed-in order ownership and account email, and saves guest orders with `user_id` set to null. With the product rows locked, it checks available bags and commits the `pending` order and its lines together, priced from current products and the shipping rule. Each line also saves its product's purchase price as `unit_cost_ore` (A11). It then creates a 30-minute embedded Checkout Session with shipping as its own **Frakt** line and the order number as client reference, and stores the session ID on the order. A guest order's `201` also sets its guest order access cookie. The client preserves the form and cart through sign-in and checkout errors, removes unavailable lines when identified, shows Stripe's form with the client secret, and clears the cart on the confirmation page. |
| Guest order access | Orders | Confirmation page (Orders), every developer's `.env`, Vercel, final verification (Account) | The order number and Stripe session ID of a new guest order, and the server-only `GUEST_ORDER_SECRET`. | `POST /api/orders` sets the cookie `guest_order_<order number>` to the HMAC-SHA256 of the session ID with the secret, `HttpOnly`, `SameSite=Lax` so it survives the return from Stripe, `Secure` in production, for `/kassa/bekraftelse` only, for seven days. Without the secret it returns `500` before saving an order. | The confirmation page opens a guest order only when that cookie matches, and returns `404` otherwise, as for an unknown session. Signed-in orders get no cookie and keep the owner check. The database stores no token, and the webhook is unchanged. Guest orders from before the cookie can't be opened. Every developer and Vercel Production and Preview need the secret before the tests and checkout work. |
| Order status | Orders | Account, admin panel (Account), Products & Cart | `orders.status`: `pending`, `paid` or `cancelled`. | New orders start `pending`. Orders from before Stage 2 are `paid`. | Only the Stripe webhook marks an order `paid`, when the session's payment status is paid and its currency and amount match the order, or cancels an expired one. `POST /api/orders` cancels its own order when Stripe can't be reached. The confirmation page and order history only read the status. |
| Product stock | Products & Cart | Orders, search | `products.stock`, a nonnegative whole number of bags. | Available bags are stock minus the quantities in `pending` orders. | Products & Cart adds and seeds the column and shows a flavour with no available bags as sold out. Orders checks available bags at payment start and is the only writer that lowers stock, in the webhook, when an order becomes `paid`. An admin purchase (Account) is the only writer that raises stock. |
| `sendOrderConfirmation(orderId)` | Account | Stripe webhook (Orders) | Order number of an order that just became `paid`. | Resolves once the email is sent and its send time saved. Throws on failure, which the webhook logs. | Reads the order, its saved lines and shipping, and `contact_email` as the recipient from the database itself. Sends the A6 email through the email adapter from `onboarding@resend.dev`, with a five-second timeout and the `Idempotency-Key` `order-confirmation-<order number>`, then saves `confirmation_email_sent_at`. **Skicka bekräftelsen igen** sends the same email with a new `Idempotency-Key` from `crypto.randomUUID()` for each attempt. Orders provides a placeholder that does nothing until Account replaces it. |
| Confirmation send time | Account | Account page | `orders.confirmation_email_sent_at`, null until an email is sent. | Set to the time of each successful send, automatic or again, and left unchanged when sending fails. | Only `sendOrderConfirmation` and `POST /api/confirmation-emails` write it. The route checks the order, its owner and the one-minute limit before sending, and saves the time after a successful send. |
| `syncProductStock(productIds)` | Products & Cart | Stripe webhook (Orders), admin purchases (Account) | IDs of the products whose stock just changed. | Resolves once Algolia has accepted the new stock. Search can need a few minutes to show it. Throws on failure, which the webhook logs. | Reads the current rows for those IDs from the database and saves their full search records to Algolia with the write key, so a record is never partial. The indexing command reads every product the same way and hands them to the search adapter, which only talks to Algolia. Orders provides a placeholder that does nothing until Products & Cart replaces it. |
| `getOrderHistory(userId, page)` | Account | Account page | Verified current user ID supplied by the server, and a page number from 1. | `{ orders, totalCount }`: five orders of that page newest first, each with `orderNumber`, `createdAt`, `status`, `items: [{ productName, quantity }]`, and `totalOre`, and the number of account orders in all. Returns an empty list and `0` when there are no account orders. | Server filters by owner and uses the stored order lines and shipping charge. The page verifies the current user before calling it. |
| `getCurrentAdmin()` | Account | Every admin page and `POST /api/admin/purchases` (Account) | Current request cookies. | `{ id, email }` when the verified user from `getCurrentUser()` has a row in `admins`, or `null`. | Each admin page and route calls it itself, because the admin layout alone protects nothing. With `null`, a page redirects to `/konto` when `getCurrentUser()` is also `null` and shows **Ingen åtkomst** otherwise. The route returns `401` or `403` the same way. Admin rows are added by hand. |
| Purchase price | Account | Admin panel, order creation (Orders) | `products.cost_ore`, a nonnegative whole number of öre per bag. | Seeded at 40 % of the price in whole kronor, `2000` for 49 kr. Admins can't change it. | Account adds and seeds the column after agreeing with Products & Cart. Order creation copies it to `order_items.unit_cost_ore`, and a purchase copies it to `purchases.unit_cost_ore`. |
| Admin purchase | Account | Products & Cart (stock and search) | `POST /api/admin/purchases` with `{ supplierId, productId, quantity }`. | Saves the purchase and raises `products.stock` by `quantity` in one transaction. | After the commit, calls `syncProductStock([productId])` and logs a failure, which leaves the purchase saved. |
| Page controls | Products & Cart | `/sok`, `/produkter`, `/konto` and `/admin/ordrar` (Account) | `{ page: number, pageCount: number, pageHref: (page: number) => string }` | **Föregående**, **Sida X av Y** and **Nästa** as links. **Föregående** is disabled on the first page and **Nästa** on the last. | Products moves the controls out of `/sok` into a shared Server Component, with no data access. Each page reads and checks its own `page` and shows **Den sidan finns inte.** itself. |
| `formatPrice(amountOre)` | Products & Cart | Catalogue, cart, Orders, Account | Integer amount in öre. | Swedish SEK display string, such as `49 kr`. | Shared formatting for server and client, with no data access. |

## Testing

Use Vitest 3 against `npm run dev`. Fetch each ticket's Route Handler when it has one, or fetch its page URL otherwise. Check status and visible content or response data, and verify every criterion in the browser. Temporarily break the ticket's behaviour and observe its integration test fail.

| Stories | Integration checks |
| --- | --- |
| P1–P3 | Fetch `/produkter` with single and multiple category filters, no matches, and an unknown category. Fetch a known and unknown product and check the brand story, flavour guide, and links. |
| P4 | Fetch the cart lookup with known, unavailable, and no IDs. Check the response data. Fetch it with `productId=abc` and check `400`. In the browser, verify quantity changes, badge, persistence, and removal with a notice. |
| O1 | Check totals below and at the free-shipping threshold and `400` for invalid contact or delivery fields. Open `/kassa` with an empty cart by hand. |
| O2 | Submit an empty item array and cases with a missing, invalid, unknown, or duplicate product ID and zero, negative, or non-integer quantities. Check `400` and no saved order or items for each case. Submit valid guest and signed-in orders. Check `201`, complete saved lines, and server-calculated totals despite client-supplied prices or shipping. Check that signed-in ownership and email come from verified identity, and that a guest order using the same email has a null owner. Check rollback with a controlled item-write failure on test-owned data. In the browser, verify the generic sign-in option and that signing in preserves the cart and form. |
| A1–A2 | Check registration with valid profile details and a compliant password, saved profile ownership, rejection of invalid details or passwords, immediate account access, correct and incorrect sign-in, and sign-out. Post a sign-in with no body and with a password that isn't text, and check `400`. |
| A3 | Fetch `/konto` signed out and with test accounts. Check the account email, empty history, newest-first ordering, original totals, and exclusion of other customers' orders. Place a guest order with the test account's email, sign in to that account, and verify that its history excludes the guest order. |
| P5–P6 | Fetch `/` and check the hero, catalogue link and featured cards. Check that the cards are distinct and the count is capped at four. Fetch legacy filtered URLs and check the destination and results, including repeated category values. Fetch `/produkter` to check the dynamic count and the no-results reset. In the browser, verify the featured selection stays in place after an add and check the tablet layout. |
| P7 | Fetch product and catalogue pages for test-owned products and compare the preset ratings and review counts. Check the visible ingredients, taste profile, shipping text, same-category priority and related-product fallback. Fetch an unknown product and check `404`. Verify back navigation with filters in the browser. |
| P8–P9 | Fetch the landing, catalogue and product pages to check the visible add controls, and `/varukorg` to check the cart page. Verify quantities, confirmation, animation, reduced motion, narrow cart rows and the last removal in the browser. |
| P10–P11 | Fetch storefront pages and check the header, footer and favicon link. Fetch an unknown storefront URL and an unknown product and verify both `404` responses and their recovery links. Observe loading and retry with a controlled delay or failure in development. Verify the mobile menu, keyboard navigation and tab icon in the browser. |
| O3 | Fetch `/kassa` and check `200` and the checkout page’s initial content. In the browser, verify the notice and summary in checkout and confirmation, and verify that invalid input keeps the form and notice visible. Reuse O1–O2 for order API regression checks. |
| O4–O5 | Post a valid test order and check `201`, a client secret, a saved `pending` order and database prices. Request more bags than are available, counting bags held by a test-owned `pending` order, and check `400`, `soldOutProductIds` and no new order. Fetch `/kassa/bekraftelse` for test-owned paid and pending orders, another customer's order, an unknown session ID and a malformed one, such as `abc`, and check the content and `404`. Post a guest test order, and fetch its confirmation with the cookie from the `201` for `200`, and without it or with a wrong value for `404`. In the browser, pay with the test card and check Stripe's lines and total, the cleared cart, and the `503` message with an invalid Stripe key. Pay as a guest locally and on Vercel, check that the confirmation turns paid by itself, then open its URL in a private window and check `404`. |
| O6 | Sign test events with the webhook secret and post them to the webhook for test-owned orders and products. Check paid status and lower stock, no change for a repeated event, `400` and no change for a bad signature, cancellation for an expired session, a paid order kept paid by a later expiry, and `200` for an ignored event. Verify the full purchase in the browser with `stripe listen` and the test card. |
| A4 | Fetch storefront pages and `/konto` as a guest and with the test session. Check the rendered header and footer labels and account link, and check the guest view after signing out. Verify the mobile menu label, button placement and navigation label updates in the browser. |
| A5 | Create test-owned `paid`, `pending` and `cancelled` orders for the test account, fetch `/konto` with the test session, and check each label. Fetch `/konto` signed out and check that no orders appear. |
| P14 | Fetch `/produkter` and check **16 smaker** and the category counts. Fetch new product pages and check their name, category, price, ingredients and photo or placeholder. |
| P12 | Run the indexing command first. Fetch `/sok?q=potatis` and check **Sida 1 av 2**, eight cards and a **Nästa** link that keeps `q`. Fetch `page=2` and check eight cards and **Sida 2 av 2**. Check `q=mango` and `q=sill` for their flavours, a search without matches, an invalid and a too-high page, the redirect for a blank `q`, and the search field on `/` but not on `/kassa`. The search tests only read the shop's own records. Run the indexing command once more after any change to it and check that `potatis` still gives two pages. Check the Algolia error message with a wrong key and **Tillbaka** from a search result in the browser. |
| P13 | Create a test-owned product with stock `0`, and one whose bags are all held by a test-owned `pending` order. Fetch their product pages and `/produkter` and check **Slutknaprad – snart tillbaka!** and the disabled add control. Check that a test-owned product with bags left still shows its add control. |
| P15 | Post a signed completed-payment event to the webhook for a test-owned order and product. Read the product's record from Algolia with the keys from `.env` and check its stock. Post it again and check the record is unchanged. The test product's ingredients don't contain "potatis", so the P12 page count stays the same. Remove the Algolia record and the test rows in `afterAll`. Check the wrong-write-key case and the indexing command in the browser and the Algolia dashboard. |
| A6 | Create a test-owned `pending` order with the contact email `delivered@resend.dev`, a Resend test address that delivers to no one. Post a signed completed-payment event to the webhook and check `200` and a saved send time. Post it again and check the send time is unchanged. In the browser, buy with the test card as a customer whose email is the Resend account's, and check the email's content. With a wrong Resend key, check that the purchase still completes and the error is logged. |
| A7 | Create test-owned `paid` and `pending` orders for the test login, and a test-owned guest order, all with the contact email `delivered@resend.dev`. Post to `POST /api/confirmation-emails` signed out and check `401`. With the test session, check `200` and a saved send time for the paid order, then `429` for an immediate second call, `404` for the pending and the guest order, and `400` for an invalid body. In the browser, check the button only on paid orders, each message, and `503` with a wrong Resend key. |
| A8 | Fetch `/admin`, `/admin/ordrar` and `/admin/lager` signed out and check the redirect to `/konto`. With the test customer session, check **Ingen åtkomst** and no admin data, and no **Admin** link on `/konto`. With the test admin session, check `200`, the admin menu, and **Admin** on `/konto`. |
| A9 | With the test admin session, create a test-owned product with stock `0` and post a purchase from a seeded supplier. Check `201`, the raised stock, a saved purchase with the product's purchase price, the product page no longer sold out, and the purchase on `/admin/lager`. Read the product's Algolia record and check its stock. Post 0 bags and an unknown flavour and check `400` and no change, then check `401` signed out and `403` with the test customer session. Remove the purchases, the Algolia record and the product in `afterAll`. Check the wrong-write-key case in the browser. |
| A10 | Create test-owned guest and account orders with each status. Fetch `/admin/ordrar` with the test admin session and check their rows, labels, **Gäst** or **Konto**, totals and newest-first order. Check **Ingen åtkomst** with the test customer session. |
| A11 | With the test admin session, compute revenue, paid count and gross profit with `sql` and check that `/admin` shows the same values. Post a test order and check its lines' saved purchase price. Mark a test-owned order paid through a signed webhook event and check that `/admin` rises by its total and profit. Check **Ingen åtkomst** with the test customer session. |
| P16 | Create test-owned products with 0, 1, 4 and 5 available bags, counting bags held by a test-owned `pending` order. Fetch their product pages and `/produkter` and check **Fåtal kvar!** at 1 and 4 only, and **Slutknaprad – snart tillbaka!** at 0. Check the cards on `/`, related cards and search in the browser. |
| P17 | Fetch `GET /api/cart` for the same test-owned products and check each `availableQuantity`, and an unknown ID in `unavailableProductIds`. In the browser, verify the warning, the unchanged quantity, the disabled **Till kassan** and the updated totals in `/varukorg` on desktop and mobile. |
| P18 | Fetch `/produkter` and `/produkter?page=2` and check eight cards on page 1, **Sida 1 av 2**, **Sida 2 av 2**, **16 smaker** on both, and a **Nästa** link that keeps `kategori`. Fetch an invalid and a too-high page and check **Den sidan finns inte.** Check that `/sok` still shows its page controls. Verify **Tillbaka** and the filter reset in the browser. |
| P19 | Fetch `/smakguiden` and check **Fem världar. Massor av krisp.** and that the old introduction is gone. Fetch `/sok?q=mango` and check the heading. Verify the position, colour and shadow in the browser. |
| O7 | Sign completed-payment events for test-owned `pending` orders and post them to the webhook: one that matches, one with a payment status that isn't paid, and one with the wrong amount. Check `200` for each, paid with lower stock for the first, and `pending` with unchanged stock for the others. Restore the O2 rollback check with a controlled item-write failure on test-owned data. |
| O8 | Fetch `/kassa/bekraftelse` for a test-owned `pending` order and check **Kollar betalningen…**, then mark it paid with a signed webhook event and fetch again for the paid confirmation without the indicator. In the browser, pay with the test card and see the confirmation appear without pressing **Uppdatera**, and check that the checks stop after 30 seconds. |
| O9 | Post an order for more bags than a test-owned product has available and check `400`, `soldOutProductIds`, the product's number in `availableQuantities`, and no new order. In the browser, verify the warning and disabled **Till betalning** in `/kassa`, and the server's number when stock changes after checkout was shown. |
| O10–O11 | Fetch `/kassa` and check `200` and the form's fields and labels. Reuse O1 for the `400` checks. In the browser, verify the paired fields, the button width, the payment layout and border, and no horizontal scrolling on mobile, tablet and desktop, and pay with the test card. |
| A12 | Fetch `/konto` after sign-out and check the guest view, as in A2. In the browser, sign in, add bags, sign out, and check the empty badge and cart, and that signing in again leaves it empty. |
| A13–A14 | Create seven test-owned orders for the test account and fetch `/konto` and `/konto?page=2` with the test session. Check five and the remaining orders newest first, **Sida 1 av …**, and **Den sidan finns inte.** for an invalid and a too-high page, on `/konto` and `/admin/ordrar` alike. With the test admin session, fetch `/admin/ordrar` and `/admin/ordrar?page=2` and check twenty orders on page 1 and the page labels. Check **Ingen åtkomst** on `?page=2` with the test customer session. |
| A15–A16 | Fetch `/konto` signed out and check the Lönnsmäll photo and campaign heading. Fetch it with the test session and check **Logga ut** inside the account panel. Verify the panel height, spacing and shadow on mobile, tablet and desktop in the browser. |

Use fictional customer details for all prototype and test data. Follow the designated test login, test-row naming, and cleanup rules in `AGENTS.md`.

- For Ticket 05, check the greeting through `/konto` with separate test-owned profiles and the profile-free designated login. Confirm each signed-in customer sees only their own name, and guests see no profile greeting.
- For Ticket 08, check checkout prefill from the current profile, manual entry without a profile, preserved entries after signing in, verified email, and the submitted delivery snapshot. Confirm per-order edits leave the profile unchanged and existing orders keep their original details.

### Delivery requirements

- Deploy Stage 1 to Vercel. Verify the complete customer journey there, including guest checkout and the signed-in path through order history.
- Document every required environment variable in `.env.example` and keep secrets out of Git.
- Record the required Supabase Auth settings in the project setup and delivery documentation. For the educational prototype, enable the Email provider and new user registration, and disable **Confirm email** so registration signs the customer in immediately. A production application must verify email addresses. [Supabase Auth configuration](https://supabase.com/docs/guides/auth/general-configuration)
- The project runs by following `README.md`. Integration tests, build, and lint pass before delivery.
- During ticket generation, assign an explicit development-role owner for Vercel deployment and an explicit owner for final browser verification on the deployed app.
- Stage 2: Orders sets up Stripe in test mode only. Test keys go into Vercel's environment variables. A separate webhook endpoint in the Stripe Dashboard points to the Vercel URL and has its own `STRIPE_WEBHOOK_SECRET`, never the local `stripe listen` secret. `.env.example` lists `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` without values. `README.md` explains the Stripe setup and local webhook forwarding.
- Stage 2: Products & Cart sets up Algolia. `.env.example` lists `ALGOLIA_APP_ID`, `ALGOLIA_INDEX_NAME`, `ALGOLIA_SEARCH_API_KEY` and `ALGOLIA_WRITE_API_KEY` without values, and the same values go into Vercel's environment variables. None of them uses `NEXT_PUBLIC_`. Local development and Vercel share one index, as they share one database. `README.md` explains the Algolia setup, the indexing command `npm run search:index` that fills the index from the database, and running it again after a failed stock sync or a change to the assortment.
- Stage 2: Account sets up Resend without an own domain. Emails are sent from `onboarding@resend.dev`, which only reaches the Resend account's own address, so the demo uses a customer with that address. Emails to other addresses fail, the error is logged, and the purchase still completes. `.env.example` lists `RESEND_API_KEY` without a value, and the same value goes into Vercel's environment variables, never with `NEXT_PUBLIC_`. `README.md` explains the Resend setup and that the tests send to `delivered@resend.dev`.
- Stage 2: Account sets up the admin panel without Supabase's secret key. An admin account is made by hand in Supabase (_Authentication → Users → Add user_, with _Auto Confirm User_), and its row in `admins` is added by hand in the SQL editor. Local development and Vercel share it, as they share one database. A second such account is the test admin, with its email and password in `.env` as `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD`. `.env.example` lists both without values, and `README.md` explains how to make an admin.
- Stage 2: When Stripe, Algolia and Resend are done, Account verifies all three together on the deployed app with the teacher's Definition of Done: search with pages, a test-card purchase with the right status, one email, lower stock in the database and in Algolia, no second effect from a repeated Stripe call, `400` for a bad signature, shopping with wrong Algolia and Resend keys, and **Skicka bekräftelsen igen** for the customer's own paid orders only.
- Final review: Orders adds `GUEST_ORDER_SECRET`, a long random value. `.env.example` lists it without a value, `README.md` explains how to make one, and the same value goes into every developer's `.env` and into Vercel's Production and Preview environment variables, never with `NEXT_PUBLIC_`.
- Final review: Account audits the teacher's Stage 2 checklist against the code, tests and recorded results, and marks each point passed, failed or not checked. The group has already checked Stage 1. The audit records two readings of the assignment: a guest owns an order through the browser that paid for it (O5), and the admin route answers `401` when signed out and `403` to a signed-in customer (A9). Account also records the adapter work done as ticket 54, ticks Ticket 35 now that its browser checks are done and approved, and runs the full suite once on Node 22 while no one else uses the database, recording the result as it is.

## Out of scope

- Delivery fulfilment and real address verification.
- Real payments, refunds, and Stripe events other than completed and expired Checkout Sessions.
- In the admin panel:
  - Editing products, prices and purchase prices.
  - Creating or editing suppliers.
  - Changing stock other than through a purchase, and changing or deleting purchases.
  - Changing an order's status, and refunds.
  - Date filters and charts in the admin lists.
  - Creating or deleting admin or customer accounts, so the shop never uses `SUPABASE_SECRET_KEY`.
  - Returning `403` from an admin page. Pages show **Ingen åtkomst** instead, since Next.js's `forbidden()` is still experimental.
- Holding bags from the moment they are added to the cart. Bags are held only from payment start.
- Saving a signed-in customer's cart in the database, keeping it after sign-out or across devices, and merging carts at sign-in. Sign-out empties the browser's cart.
- Removing only the paid bags from the cart after payment. The confirmation page clears the whole cart, as in O5.
- Keeping a newer cart when an older confirmation page is reopened. Opening any confirmation page clears the cart, as in O5.
- Opening a guest order's confirmation in another browser or device, or after seven days. The guest keeps the confirmation email.
- Opening confirmations of guest orders placed before the guest order access cookie.
- Releasing a customer's earlier held bags when they start payment again. Those bags are released when the earlier session expires.
- Backorders and back-in-stock notices. A sold-out flavour can't be bought.
- Password reset, profile editing, and custom inactivity tracking.
- Claiming earlier guest orders by email.
- Newsletter and cookie popups.
- Customer-submitted ratings or reviews and individual review records.
- Searching the database when Algolia can't be reached. Search then shows an error message instead.
- Search as you type, suggestions, sorting and category filters on `/sok`.
- Limiting the quantity selector to the available bags. Checkout stops orders for more bags than are available.
- Seasonal labels, such as a Christmas badge for Sillröra.
- Photos for the eight new flavours that use the placeholder. A photo can later replace the placeholder without other changes.
- An own email domain in Resend. Emails are sent from `onboarding@resend.dev`.
- Sending the confirmation again for guest orders or from `/kassa/bekraftelse`. Only signed-in customers send it again, from `/konto`.
- Retrying a failed automatic email. The customer can send it again from `/konto`.
- Showing in `/konto` when the confirmation was last sent.
- Stopping two simultaneous presses from separate tabs, which can send two emails. The button is disabled while it sends.

## Open questions

Stage 2 is planned one integration at a time. Stripe, Algolia, Resend, the admin panel, the Stage 2 improvements and the final review are decided. The remaining Stripe reliability ideas stay in [the improvement backlog](stage-2/improvements-stage-2.md) and are not planned. One question remains:

- Resend's docs don't say outright that `delivered@resend.dev` accepts email from `onboarding@resend.dev`, though their own examples do so. Account checks it by hand in the first Resend ticket and raises it with the group if Resend refuses.
