# E-shop i Next.js – Etapp 2

> Källa: lärarens uppgiftsbeskrivning **E-shop i Next.js – Etapp 2** (5 sidor).
> Checklistan visar granskningen i Ticket 58 mot kod och tester på `main` (`3eb3e34862c2be00c9e9c35d881151ca81d9eda7`), tidigare verifieringsrapporter och driftskontrollen den 10 december 2026.
> Om inget annat anges är punkterna krav eller instruktioner från uppgiften. Avsnittet med kompletterande grillfrågor innehåller förslag, inte ytterligare lärarkrav.

**Godkänd** betyder att koden, ett test eller en dokumenterad kontroll styrker punkten. **Underkänd** anger en konstaterad avvikelse. **Ej kontrollerad** anger att underlaget saknas eller är ofullständigt för den kontrollen. Den ansvariga rollen står vid varje punkt.
## 1. Uppgift och förutsättningar

Koppla e-shopen till tre externa tjänster, en per person. När kunden har betalat möts alla tre integrationer i samma webhook.

- Etapp 1 är färdig: produkter, kassa, inloggning och orderhistorik fungerar. **Godkänd** · Gruppen. Gruppen har redan kontrollerat etapp 1. [Ticket 12][t12] beskriver de två kundresorna.
- Algolia är integrerat för produktsökning med paginering. **Godkänd** · Products & Cart. [Söktesterna][search-test] och [Ticket 58][t58] visar sökning och två resultatsidor.
- Stripe är integrerat för betalning med testkort och visning av betalningsstatus. **Godkänd** · Orders. [Stripe-adaptern][payment] och det driftsatta testköpet i [Ticket 58][t58].
- Resend är integrerat för orderbekräftelser via e-post. **Godkänd** · Account. [Mejlutskicket][send-mail] anropas från webhooken. [Ticket 35][t35] dokumenterar ett accepterat testmejl.
- Kunden kan skicka orderbekräftelsen igen från orderhistoriken. **Godkänd** · Account. [A7][prd] och [mejltesterna][resend-test] täcker utskicket från orderhistoriken och tillhörande API.
- Alla tre integrationer samverkar i samma Stripe-webhook. **Godkänd** · Orders, Products & Cart, Account. [Webhooken][webhook] genomför betalning och lageravdrag, skickar mejl och synkroniserar sökindexet.

**Adminpanel:** frivillig enligt uppgiften. Villkor för admin-routes gäller om sådana byggs.

## 2. Roller och ansvar

Varje person ansvarar för en integration. Gruppen får själv välja ansvarsfördelning om den skiljer sig från etapp 1.

| Roll enligt uppgiften | Tjänst | Ansvar | Ansvar i webhooken |
| --- | --- | --- | --- |
| Products | Algolia | Indexering, sökning, paginering och lagersaldo | Minska lagersaldot och synkronisera med Algolia |
| Orders | Stripe | Betalning, bekräftelsesida och webhook | Verifiera signatur och markera order som betald |
| Customers | Resend | Orderbekräftelse och Skicka igen | Skicka mejlet en gång |

- Utse ansvarig för Products / Algolia. **Godkänd** · Products & Cart. [PRD:s Touchpoints][touch] tilldelar Products & Cart Algolia.
- Utse ansvarig för Orders / Stripe. **Godkänd** · Orders. [PRD:s Touchpoints][touch] tilldelar Orders Stripe.
- Utse ansvarig för Customers / Resend. **Godkänd** · Account. [PRD:s Touchpoints][touch] tilldelar Account Resend.
- Bestäm gemensamma touchpoints: vem bygger vad och i vilken ordning? **Godkänd** · Gruppen. [Touchpoints][touch] anger avsändare och mottagare. [Ticket 35][t35] anger integrationsberoenden.
- Dokumentera touchpoints under `Touchpoints` i `docs/PRD.md`. **Godkänd** · Gruppen. [PRD:s Touchpoints][touch].

## 3. Förberedelser före grillningen

- Uppdatera constraints i `AGENTS.md`. **Godkänd** · Gruppen. [AGENTS.md][agents] omfattar etapp 2.
- Uppdatera även `constraints.md` om filen finns. **Godkänd** · Gruppen. Ingen separat `constraints.md` finns bland de spårade filerna. Villkoret är uppfyllt.
- Ta bort följande tidigare constraint: **Godkänd** · Gruppen. [AGENTS.md][agents] innehåller etapp 2-regeln.

```md
- Plan stage 1 only.
```

- Ersätt den med följande formulering från uppgiften: **Godkänd** · Gruppen. [AGENTS.md][agents] planerar etapp 2 i samma PRD, ER och tickets och inkluderar gruppens beslutade adminpanel.

```md
- Plan stage 2 now, and add to the same PRD, ER and tickets. Put ideas for an
  admin panel under Out of scope, unless the group has already built one
```

- Behåll alla andra befintliga constraints. **Ej kontrollerad** · Gruppen. De nuvarande reglerna finns i [AGENTS.md][agents]. Bevarandet av varje ursprunglig regel har inte stämts av mot uppgiften från etapp 1.
- Agenten frågar gruppen om godkännande innan ett nytt bibliotek läggs till. **Godkänd** · Gruppen. [AGENTS.md][agents] kräver gruppens godkännande före nya bibliotek.
- Ta ställning till `zod`, `algoliasearch` och `stripe`. **Godkänd** · Gruppen. [package.json][package] anger `zod`, `algoliasearch` och `stripe`.
- Ta ställning till Stripes React-paket om embedded väljs. **Godkänd** · Orders. [package.json][package] anger `@stripe/stripe-js` och `@stripe/react-stripe-js`. [Betalningsvyn][stripe-ui] använder dem för embedded checkout.
- Anropa Resend med `fetch` (inte ett nytt Resend-SDK). **Godkänd** · Account. [Mejladaptern][email] använder `fetch`. [package.json][package] har inget Resend-SDK.

## 4. Grillning – beslut och arbetsordning

- Grilla tillsammans, en integration i taget. **Ej kontrollerad** · Gruppen. [PRD][prd] beskriver upplägget en integration i taget. Hela gruppens deltagande har inte verifierats.
- Starta en ny chatt för varje integration. **Ej kontrollerad** · Gruppen. [Promptloggarna][prompts] visar separata ticketuppdrag. Antalet grillchattar har inte verifierats.
- Bifoga `docs/PRD.md`, `docs/ER.md`, `AGENTS.md` och uppgiftsbeskrivningen i varje grillning. **Ej kontrollerad** · Gruppen. [Promptloggarna][prompts] styrker inte vilka bilagor som fanns i varje grillning.
- Grilla Stripe först eftersom Algolia och Resend är beroende av webhooken. **Ej kontrollerad** · Gruppen. [Touchpoints][touch] och ticketberoendena sätter webhooken först i byggordningen. Grillningens ordningsföljd har inte verifierats.
- Välj Stripe hosted eller embedded. **Godkänd** · Orders. [O4][prd] och [Ticket 26][t26] anger embedded checkout.
- Bestäm vad som händer om en produkt tar slut medan kunden betalar. **Godkänd** · Orders, Products & Cart. [O4 och O6][prd] beskriver reservation av påsar och frisläppning när betalningssessionen löper ut.
- Bestäm ansvar och byggordning för alla gemensamma touchpoints. **Godkänd** · Gruppen. [Touchpoints][touch] anger kontrakten. [Ticket 35][t35] visar ordningen för verifieringsberoendena.
- Bestäm hur många produkter som visas per sida (minst två sidor med befintligt produktutbud). **Godkänd** · Products & Cart. [P12][prd] och [sökadaptern][search] anger åtta per sida. Två sidor visas i [Ticket 58][t58].
- Bestäm hur produkter initialt skickas till Algolia (skript om adminpanel saknas). **Godkänd** · Products & Cart. [Indexeringsskriptet][index] hämtar sortimentet och skickar det till Algolia även när adminpanelen finns.
- Bestäm hur tester körs utan att riktiga mejl skickas. **Godkänd** · Account. [README][readme] och [mejltesterna][resend-test] anger `delivered@resend.dev` för automatiska tester.
- Uppdatera befintliga `docs/PRD.md` och `docs/ER.md` med besluten. **Godkänd** · Gruppen. [PRD][prd] och [ER][er] innehåller etapp 2-besluten.

## 5. Orders – Stripe

### Betalning

- Implementera vald betalningslösning: hosted eller embedded. **Godkänd** · Orders. [Stripe-adaptern][payment] skapar en embedded session. [Ticket 58][t58] bekräftar betalning i den driftsatta butiken.
- Hämta pris från databasen, aldrig från webbläsaren. **Godkänd** · Orders. [Orderrutten][orders] hämtar pris ur Postgres. [Ordertesterna][orders-test] kontrollerar att databaspriset används.
- Spara ordern med status `pending` före betalningen. **Godkänd** · Orders. [Betalningstestet][payment-test] kontrollerar att ordern är `pending` när klienthemligheten lämnas ut.
- Använd enbart Stripe-testnycklar och testbetalningar. **Godkänd** · Orders. [Stripe-adaptern][payment] kräver en testnyckel. Stripe visade **TEST MODE** i [Ticket 58][t58].
- Behåll varukorgen om kunden avbryter betalningen. **Godkänd** · Orders. [Ticket 26][t26] dokumenterar att omladdning före betalning har kvar varukorgen. [Bekräftelsesidan][confirmation] tömmer den efter betald order.
- Hantera eventet `checkout.session.expired` så att ordern blir `cancelled`. **Godkänd** · Orders. [Webhooktesterna][webhook-test] kontrollerar att den utgångna sessionen avbryter ordern och frigör påsarna.

### Bekräftelsesida

- Bekräftelsesidan visar orderns status. **Godkänd** · Orders. [Bekräftelsetesterna][confirmation-test] täcker väntande och betald order. [Ticket 58][t58] såg den betalda vyn på Vercel. Den betalda vyn visar även orderuppgifter för ägaren enligt O5. Uppgiften beskriver sidan som en statusvy.
- Endast kunden som äger ordern får se dess status. **Godkänd** · Orders. [O5][prd] och [Ticket 55][t55] visar verifierad kontoägare eller gästens signerade webbläsarkaka. Se beslutet nedan.
- Bekräftelsesidan ändrar aldrig orderstatus. **Godkänd** · Orders. [Bekräftelsesidan][confirmation] läser ordern. [Bekräftelsetesterna][confirmation-test] kontrollerar att en omladdning lämnar status väntande.
- Betalningsstatus ändras till betald via den verifierade webhooken, inte via klienten. **Godkänd** · Orders. [Webhooken][webhook] markerar betald först efter signerad händelse och matchande belopp och valuta. [Webhooktesterna][webhook-test] täcker villkoren.

## 6. Products – Algolia

### Sökning och paginering

- Skicka produkterna till Algolia för indexering. **Godkänd** · Products & Cart. [Ticket 57][t57] dokumenterar en indexering av 16 produkter.
- Kunden kan söka efter produkter. **Godkänd** · Products & Cart. [Söktesterna][search-test] hittar Mangohetta och Sillröra. [Ticket 58][t58] visar sökträffar i Edge.
- Sökresultaten är paginerade. **Godkänd** · Products & Cart. [Söktesterna][search-test] kontrollerar två olika sidor med åtta träffar vardera.
- Under träffarna finns Föregående och Nästa. **Godkänd** · Products & Cart. [Söktesterna][search-test] kontrollerar länkarna. Båda kontrollerna klickades i Edge vid [Ticket 58][t58].
- Aktuell sida och totalt antal sidor visas, exempelvis `Sida 2 av 5`. **Godkänd** · Products & Cart. [Ticket 58][t58] visade **Sida 1 av 2** och **Sida 2 av 2**.
- Sökordet syns i URL:en som `q`. **Godkänd** · Products & Cart. [Söksidan][search-page] läser `q`. [Ticket 58][t58] öppnade `/sok?q=potatis`.
- Aktuell sida syns i URL:en som `page`, exempelvis `?q=lampa&page=2`. **Godkänd** · Products & Cart. [Ticket 58][t58] öppnade `/sok?q=potatis&page=2`.
- Sökordet finns kvar när kunden byter sida. **Godkänd** · Products & Cart. [Söktesterna][search-test] kontrollerar att båda länkarna behåller `q`.
- Antalet produkter per sida ger minst två sidor. **Godkänd** · Products & Cart. [Sökadaptern][search] begär åtta produkter per sida. [Ticket 58][t58] verifierade två sidor för `potatis`.

### Databas, lager och indexering

- Databasen är sanningskällan för pris och lagersaldo. **Godkänd** · Orders, Products & Cart. [Orderrutten][orders] läser pris och lager ur Postgres. [Söksidan][search-page] hämtar produktkorten från Postgres.
- Algolia är endast en kopia för sökning. **Godkänd** · Products & Cart. [Sökadaptern][search] lämnar produkt-ID:n till söksidan. [Söksidan][search-page] hämtar produktuppgifter från databasen.
- En slutsåld produkt går inte att köpa. **Godkänd** · Products & Cart, Orders. [Slutsåldtesterna][sold-out] kontrollerar avstängda köpknappar. [Ordertesterna][orders-test] täcker överbeställning.
- Kassan kontrollerar lagersaldot mot databasen. **Godkänd** · Orders. [Orderrutten][orders] låser berörda produktrader och räknar av reserverade påsar. [Betalningstestet][payment-test] täcker lagerkontrollen.
- Om adminpanel saknas: ett skript skickar alla produkter till Algolia. **Godkänd** · Products & Cart. [Indexeringsskriptet][index] används för hela sortimentet. [Ticket 57][t57] dokumenterar en körning.
- Om admin-route finns: den svarar HTTP 401 utan inloggad admin. **Godkänd** · Account. [Inköpsrutten][purchases] ger `401` till utloggad och `403` till inloggad kund enligt A9 och [admintesterna][purchases-test]. Se beslutet nedan.
- Lagersaldo minskas vid bekräftad betalning i samma databastransaktion som orderns status ändras. **Godkänd** · Orders, Products & Cart. [Webhooken][webhook] sänker lager och markerar ordern betald i samma `sql.begin`.
- Nytt lagersaldo synkroniseras med Algolia efter transaktionen. **Godkänd** · Products & Cart. [Lagertestet för sök][stock-sync] kontrollerar att Algolia får databasens nya saldo.

**Gruppens tolkningar av uppgiften**

- **O5.** Gästens order tillhör webbläsaren där betalningen startades och genomfördes. Den behöver orderns signerade kaka för att öppna bekräftelsen inom sju dagar. Kontoordrar kräver den verifierade ägarens session. [PRD][prd] · [Ticket 55][t55]
- **A9.** Adminrutten svarar `401` när besökaren är utloggad. En inloggad kund har identifierats men saknar behörighet och får `403`. [PRD][prd] · [Admintestet][purchases-test]

## 7. Customers – Resend

### Automatisk orderbekräftelse

- Orderbekräftelse skickas via e-post efter bekräftad betalning. **Godkänd** · Account. [Webhooken][webhook] anropar [mejlutskicket][send-mail] efter transaktionen. [Ticket 35][t35] anger att Resend accepterade ett testmejl.
- Mejlet innehåller orderns produkter. **Godkänd** · Account. [Mejlmallen][mail-template] skriver produktnamn från sparade orderrader.
- Mejlet innehåller antal. **Godkänd** · Account. [Mejlmallen][mail-template] visar antal på varje rad.
- Mejlet innehåller orderns summa. **Godkänd** · Account. [Mejlmallen][mail-template] summerar sparat radpris gånger antal samt frakt.
- Mottagaradressen hämtas från kunden på ordern, aldrig från webbläsaren. **Godkänd** · Account. [Mejlutskicket][send-mail] läser `contact_email` från ordern. [Mejlrutten][resend] för omskick använder samma sparade mottagare.
- Samma order ger endast ett automatiskt mejl även om Stripe anropar webhooken flera gånger. **Godkänd** · Orders, Account. [Webhooktesterna][webhook-test] kontrollerar att en upprepad händelse lämnar utskickstiden oförändrad. [Mejlutskicket][send-mail] använder samma nyckel per order för det första utskicket.
- Databasen sparar när mejlet senast skickades. **Godkänd** · Account. [Mejlutskicket][send-mail] uppdaterar `confirmation_email_sent_at` när Resend accepterar utskicket.

### Skicka igen

- Kunden kan skicka orderbekräftelsen igen från orderhistoriken. **Godkänd** · Account. [Orderhistoriken][order-history] visar knappen för betalda ordrar. [Mejltesterna][resend-test] kontrollerar API-anropet.
- Funktionen är begränsad till kundens egna ordrar. **Godkänd** · Account. [Mejlrutten][resend] använder användar-ID från den verifierade sessionen. [Mejltesterna][resend-test] täcker nekad åtkomst till andras ordrar.
- Funktionen är begränsad till betalda ordrar. **Godkänd** · Account. [Mejltesterna][resend-test] kontrollerar `404` för väntande order och `200` för ägarens betalda order.
- Högst ett mejl per minut får skickas igen. **Godkänd** · Account. [Mejltesterna][resend-test] kontrollerar `429` efter både ett första utskick och ett omskick.
- Varje nytt försök får en egen `Idempotency-Key`. **Godkänd** · Account. [Mejlrutten][resend] använder `crypto.randomUUID()` för varje tillåtet försök.
- Tidpunkten för senaste skickade mejl sparas i databasen. **Godkänd** · Account. [Mejltesterna][resend-test] kontrollerar att omskicket sparar en ny utskickstid.

## 8. Gemensam Stripe-webhook

Stegen nedan följer lärarens ordning. Steg 3 och 4 körs endast när steg 2 faktiskt ändrade ordern till betald.

| Steg | Ansvar | Vid fel |
| --- | --- | --- |
| 1. Kontrollera att anropet kommer från Stripe | Orders | HTTP 400 |
| 2. Markera ordern som betald och minska lagersaldot i samma transaktion | Orders + Products | HTTP 500, så försöker Stripe igen |
| 3. Skicka orderbekräftelsen | Customers | Logga felet och gå vidare |
| 4. Skicka nytt lagersaldo till Algolia | Products | Logga felet och gå vidare |
| 5. Svara HTTP 200 | Orders | – |

### Implementation och felhantering

- Verifiera Stripes signatur innan ordern eller lagret ändras. **Godkänd** · Orders. [Webhooken][webhook] verifierar signaturen före databastransaktionen.
- Returnera HTTP 400 vid ogiltig signatur. **Godkänd** · Orders. [Webhooktesterna][webhook-test] och [Ticket 35][t35] dokumenterar `400` vid ogiltig signatur.
- Markera ordern som betald och minska lagersaldot atomärt i samma databastransaktion. **Godkänd** · Orders, Products & Cart. [Webhooken][webhook] gör båda uppdateringarna i samma transaktion. [Webhooktesterna][webhook-test] kontrollerar den lyckade vägen.
- Returnera HTTP 500 om transaktionen misslyckas så att Stripe kan försöka igen. **Godkänd** · Orders. [Webhooken][webhook] fångar transaktionsfel och svarar `500`. Kontrollerat i kod.
- Kör mejlutskick endast när transaktionen ändrade ordern till betald. **Godkänd** · Orders, Account. [Webhooken][webhook] får ett värde från transaktionen först när en väntande order har blivit betald.
- Kör Algolia-uppdatering endast när transaktionen ändrade ordern till betald. **Godkänd** · Orders, Products & Cart. [Webhooken][webhook] kör lagersynk under samma villkor som mejlet. [Lagertestet för sök][stock-sync] täcker den lyckade vägen.
- Logga fel vid mejlutskick och fortsätt till Algolia-uppdateringen. **Godkänd** · Orders, Account. [Webhooken][webhook] loggar mejlfelet och går vidare till lagersynken. [Ticket 35][t35] dokumenterar betalning med fel Resend-nyckel lokalt.
- Logga fel vid Algolia-uppdatering och fortsätt. **Godkänd** · Orders, Products & Cart. [Webhooken][webhook] loggar synkfelet och svarar `200`. [Ticket 35][t35] dokumenterar en lokal körning med fel Algolia-nyckel.
- Returnera HTTP 200 när webhookens flöde är färdigt enligt ovan. **Godkänd** · Orders. [Webhooktesterna][webhook-test] kontrollerar `200` efter lyckad betalning.
- Upprepade Stripe-anrop orsakar inte dubbla lageravdrag. **Godkänd** · Orders, Products & Cart. [Webhooktesterna][webhook-test] kontrollerar lager före och efter en upprepad händelse.
- Upprepade Stripe-anrop orsakar inte dubbla automatiska orderbekräftelser. **Godkänd** · Orders, Account. [Webhooktesterna][webhook-test] kontrollerar att utskickstiden förblir densamma. [Ticket 35][t35] dokumenterar den lokala replaykontrollen.
- Implementera gruppens beslut för produkter som tar slut under pågående betalning. **Godkänd** · Orders, Products & Cart. [Betalningstestet][payment-test] täcker överbeställning under reservation och [webhooktesterna][webhook-test] täcker att den frigörs vid utgången session.

## 9. Gemensamma tekniska krav

### Adapters och separation of concerns

- All kod som kommunicerar med externa tjänster ligger i `lib/integrations/`. **Godkänd** · Gruppen. [Ticket 54][t54] dokumenterar serveradaptrarna för de tre etapp 2-tjänsterna. [Betalningsvyn][stripe-ui] laddar Stripe.js för det inbäddade formuläret.
- Algolia-kommunikation ligger i `lib/integrations/search.ts`. **Godkänd** · Products & Cart. [Sökadaptern][search].
- Stripe-kommunikation ligger i `lib/integrations/payment.ts`. **Godkänd** · Orders. [Stripe-adaptern][payment].
- Resend-kommunikation ligger i `lib/integrations/email.ts`. **Godkänd** · Account. [Mejladaptern][email].
- Övriga delar av appen använder gruppens egna funktioner och typer. **Godkänd** · Gruppen. [Webhooken][webhook], [söksidan][search-page] och [mejlutskicket][send-mail] använder projektets adapterfunktioner. [Ticket 57][t57] dokumenterar att skriptet lämnar produkterna till adaptern.

### Timeout och felhantering

- Varje externt tjänsteanrop har en tidsgräns (timeout). **Godkänd** · Gruppen. [Stripe][payment] och [Resend][email] har fem sekunders tidsgräns. [Algolia][search] har tidsgränser för anslutning, läsning och skrivning.
- Kunden får ett begripligt felmeddelande när en tjänst ligger nere. **Godkänd** · Gruppen. [Söksidan][search-page], [kassan][checkout] och [omskicksknappen][resend-button] ger svensk återkoppling vid fel i respektive köp- eller omskicksflöde.
- Shoppen kraschar inte när en extern tjänst ligger nere. **Godkänd** · Gruppen. [Ticket 35][t35] beskriver isolerade Algolia- och Resendfel. [Orderrutten][orders] svarar `503` vid fel från Stripe och avbryter den nya ordern.
- Det går fortfarande att handla om Algolia-nyckeln är felaktig. **Godkänd** · Products & Cart. [Ticket 35][t35] dokumenterar lokala köptester med fel Algolia-nycklar.
- Det går fortfarande att handla om Resend-nyckeln är felaktig. **Godkänd** · Account. [Ticket 35][t35] dokumenterar en lokalt betald order med fel Resend-nyckel.

### Validering med Zod

- All data som kommer utifrån valideras. **Underkänd** · Account, Products & Cart. [Ticket 56][t56] och [Ticket 57][t57] täcker gränserna de ändrade. Det breda Zod-kravet har luckor. [Adminöversikten][admin] jämför `period` mot sina egna värden och [produktsidan][product-page] läser navigeringsparametrar utan Zod-schema.
- Felaktiga inkommande data ger HTTP 400 eller ett begripligt meddelande om det gäller en sida. **Underkänd** · Products & Cart, Account. Flera rutter returnerar `400` och sidnumrering visar begriplig återkoppling. Ett upprepat `q` i [sökningen][search-page] leder till katalogen utan meddelande. [Adminöversikten][admin] växlar tyst till all tid vid ogiltig `period`.
- I Stripe-webhooken används Stripes signatur som kontroll enligt uppgiften. **Godkänd** · Orders. [Stripe-adaptern][payment] använder `constructEvent` för signaturkontroll. [Webhooken][webhook] svarar `400` om kontrollen misslyckas.

### Nycklar och säkerhet

- Tjänsternas hemliga nycklar finns endast på servern. **Godkänd** · Gruppen. De tre serveradaptrarna har `server-only`. [README:s variabellista][readme] anger användningsplats.
- Hemliga nycklar använder aldrig prefixet `NEXT_PUBLIC_`. **Godkänd** · Gruppen. [.env.example][env] innehåller ett enda `NEXT_PUBLIC_`-namn för Stripes publika nyckel.
- Endast Stripes publika nyckel får exponeras som undantag vid embedded betalning enligt integrationskravet. **Godkänd** · Orders. [Betalningsvyn][stripe-ui] läser `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
- `.env` ligger aldrig i Git. **Godkänd** · Gruppen. `git check-ignore` bekräftade att `.env` ignoreras. `git ls-files` och historiksökningen för `.env` och `.env.local` hittade inga sådana filer.
- AI-agenten läser aldrig `.env`. **Godkänd** · Gruppen. [AGENTS.md][agents] anger regeln. Vid denna granskning läste bara appen och testverktygen den lokala konfigurationen.
- Stripe körs endast med testnycklar, utan riktiga betalningar. **Godkänd** · Orders. [Stripe-adaptern][payment] kräver prefixet `sk_test_`. [Ticket 58][t58] verifierade sandlådan.

## 10. Vercel och tjänsternas konfiguration

- Lägg in nödvändiga tjänstenycklar som miljövariabler på Vercel. **Godkänd** · Gruppen. [Ticket 35][t35] och [Ticket 58][t58] visar körande sökning, checkout och omskicks-API i den driftsatta appen. [README][readme] listar variabler per miljö.
- Skapa en webhook i Stripe som pekar på appens Vercel-adress. **Godkänd** · Orders. [Ticket 35][t35] anger produktionsadressen och den separata webhooken. Betalningen uppdaterades på Vercel i [Ticket 58][t58].
- Konfigurera en separat `STRIPE_WEBHOOK_SECRET` för Vercel-webhooken. **Godkänd** · Orders. [Ticket 35][t35] dokumenterar Vercels egen webhookkonfiguration och gruppens godkännande.
- Använd inte den lokala webhook-hemligheten för Vercel-webhooken. **Godkänd** · Orders. [Ticket 35][t35] hänvisar till separat driftsatt endpoint. Konfigurationen med separata signeringshemligheter finns i [README][readme].
- Om Resend används utan egen domän: demonstrera mejlet med en kund vars adress är samma som adressen på Resend-kontot. **Ej kontrollerad** · Account. [Ticket 35][t35] anger att gruppens manuella kontroller godkänts. Det enskilda inboxutfallet är inte återgivet i PR:n.
- Verifiera att samtliga integrationer fungerar på Vercel. **Ej kontrollerad** · Gruppen. Sökning och betalning verifierades i Edge under [Ticket 58][t58]. [Ticket 35][t35] styrker det driftsatta omskicks-API:t, men specificerar inga individuella dashboardresultat.

## 11. Arbetsflöde, spec och tickets

- Slutför grillningen tillsammans enligt avsnitt 4. **Ej kontrollerad** · Gruppen. [PRD][prd] och [ER][er] visar besluten. Underlag för varje grillning saknas i den här granskningen.
- Lägg till etapp 2 i samma `docs/PRD.md` (inte en separat PRD). **Godkänd** · Gruppen. [PRD][prd] innehåller etapp 1 och 2.
- Lägg till etapp 2 i samma `docs/ER.md` (inte en separat ER-fil). **Godkänd** · Gruppen. [ER][er] innehåller etapp 1 och 2.
- Lägg till nya tickets i respektive persons befintliga fil under `docs/tickets/`. **Godkänd** · Gruppen. Etapp 2 finns i [Account][account-tickets], [Orders][order-tickets] och [Products & Cart][product-tickets].
- Fortsätt befintlig ticketnumrering. **Godkänd** · Gruppen. [Ticket 01][t01] och rollernas ticketfiler för samma numrering fram till [Ticket 58][t58].
- Bygg en ticket i taget. **Ej kontrollerad** · Gruppen. Mergade PR:er visar avgränsade tickets. Hur många enskilda tickets som pågick samtidigt har inte verifierats.
- Testa varje ticket manuellt. **Ej kontrollerad** · Gruppen. Flera manuella resultat finns, exempelvis i [Ticket 55][t55]. [PR #68][pr68] saknar ett eget manuellt resultat för Ticket 54.
- Testa varje ticket med integrationstest. **Ej kontrollerad** · Gruppen. [Vitest-sviten][tests] och [PRD:s Testing][testing] beskriver täckningen. Ett eget verifierat integrationstest per ticket har inte styrkts.
- Fyll i promptloggen. **Underkänd** · Gruppen. [Promptloggarna][prompts] innehåller arbete från alla roller. Account-loggen saknar poster för exempelvis Ticket 35 och Ticket 54.

## 12. Definition of Done – lärarens slutchecklista

- Sökningen hittar produkter, och Föregående och Nästa byter sida med sökordet kvar. **Godkänd** · Products & Cart. [Söktesterna][search-test] kontrollerar länkarna. Edge visade båda sidorna med samma sökord enligt [Ticket 58][t58].
- Ett köp med testkort visar rätt status på bekräftelsesidan. **Godkänd** · Orders. Den betalda bekräftelsen och tom varukorg observerades i Edge enligt [Ticket 58][t58].
- Köpet ger ett mejl, lägre saldo i databasen och samma saldo i Algolia. **Ej kontrollerad** · Orders, Products & Cart, Account. [Ticket 35][t35] dokumenterar lokala kontroller och godkänd manuell verifiering. Det samlade resultatet från inkorg, Postgres och Algolia på Vercel har inte återgetts.
- Samma Stripe-anrop två gånger ger inget extra mejl eller lageravdrag. **Ej kontrollerad** · Orders, Account. [Webhooktesterna][webhook-test] och [Ticket 35][t35] dokumenterar oförändrat saldo och oförändrad utskickstid vid lokal replay. Enskilt resultat från Stripe Dashboard mot Vercel har inte återgetts.
- Ett anrop med fel signatur får HTTP 400. **Godkänd** · Orders. [Ticket 35][t35] dokumenterar `400` från Vercel vid fel signatur.
- Med fel nyckel till Algolia går det fortfarande att handla. **Ej kontrollerad** · Products & Cart. [Ticket 35][t35] dokumenterar lokalt köp trots felaktiga Algolia-nycklar. Enskilt Vercel-resultat har inte återgetts.
- Med fel nyckel till Resend går det fortfarande att handla. **Ej kontrollerad** · Account. [Ticket 35][t35] dokumenterar lokal betald order trots felaktig Resend-nyckel. Enskilt Vercel-resultat har inte återgetts.
- Skicka igen fungerar bara för kundens egna betalda ordrar. **Godkänd** · Account. [Ticket 35][t35] dokumenterar sex godkända mejltester mot den driftsatta appen, inklusive ägare, orderstatus och inloggning.
- Allt fungerar på Vercel. **Ej kontrollerad** · Gruppen. [Ticket 58][t58] täcker sökning, gästbetalning och utloggat `/konto`. För enskilda dashboardresultat återstår evidens enligt avsnitt 10.
- Samtliga tester går igenom. **Godkänd** · Account. Alla 147 tester i 26 filer gick igenom i den slutliga körningen på Node 22.23.5. Se [Ticket 58][t58].
- `npm run build` går igenom. **Godkänd** · Account. `npm run build` lyckades på Node 22.23.5 och genererade 24 av 24 sidor. Se [Ticket 58][t58].

## 13. Inlämning och redovisning

Inlämning, redovisning, bedömning och reflektion följer också **Grupparbete – E-shop i Next.js**, s. 1–4.

- Kontrollera att inlämningskraven i den ursprungliga gruppuppgiften är uppfyllda. **Ej kontrollerad** · Gruppen. Git-historiken, [README][readme], [AGENTS.md][agents], [SQL-schemat][setup], [ER][er], [PRD][prd], [tickets][account-tickets], [designen][design] och [promptloggarna][prompts] finns i repot. Lärarens åtkomst, länken i Teams och gruppmedlemmarnas PDF-inlämningar har inte verifierats.
- Kontrollera redovisningskraven i den ursprungliga gruppuppgiften. **Ej kontrollerad** · Gruppen. Uppgiften ber gruppen visa köpflödet, orderhistoriken och integrationerna. Varje medlem förklarar sin kod, server- och klientdelarna och hur ett agentfel upptäcktes. Själva redovisningen har inte verifierats.
- Kontrollera bedömnings- och reflektionskraven i den ursprungliga gruppuppgiften. **Ej kontrollerad** · Gruppen och varje medlem. Gruppens tekniska underlag finns i denna audit. Individuell redovisning, bedömning och reflektionens delar A–E har inte bedömts här.
- `README.md` beskriver hur alla tre tjänster sätts upp. **Godkänd** · Account. [README][readme] beskriver Stripe, Algolia och Resend.
- `.env.example` innehåller namnen på samtliga miljövariabler/nycklar, utan värden. **Godkänd** · Account. [.env.example][env] jämfördes med servern, indexeringsskriptet och testsviten. Alla projektspecifika nycklar har tomma värden.
- Förbered redovisningen. **Ej kontrollerad** · Gruppen. Redovisningens förberedelser omfattades inte av repogranskningen.
- Lämna in före deadline. **Ej kontrollerad** · Gruppen. Någon inlämning har inte verifierats.

| Datum | Aktivitet |
| --- | --- |
| Torsdag 3 december 2026 | Avstämning av etapp 1, presentation av etapp 2 och genomgång av Algolia, Stripe och Resend |
| 3–10 december 2026 | Grillning, planering och implementation |
| Fredag 11 december 2026, kl. 11–14 | Redovisning |
| Fredag 11 december 2026, kl. 23:59 | Deadline |

---

## 14. Kompletterande grillfrågor för Knas och Krisp (gruppens egna frågor, inte lärarkrav)

### Stripe och lager

- Hur undviker vi översäljning när flera kunder betalar samtidigt? **Godkänd** · Orders, Products & Cart. [Orderrutten][orders] låser berörda produkter och räknar reserverade påsar innan en ny order sparas.
- Hur hanterar vi en lyckad betalning som inte kan matchas mot tillgängligt lager? **Godkänd** · Orders. [Webhooken][webhook] återställer transaktionen och svarar `500` om lagret inte kan sänkas. [Förbättringslistan][backlog] beskriver ytterligare återhämtning.
- Hur säkerställer vi att upprepade eller samtidiga webhook-anrop inte orsakar dubbla sidoeffekter? **Godkänd** · Orders, Account. [Webhooken][webhook] låser ordern, kontrollerar att den är väntande och kör följdstegen efter att status har ändrats.
- Vilka befintliga orderstatusar, databasfält och transaktioner behöver ändras? **Godkänd** · Gruppen. [ER][er] beskriver orderstatus, Stripe-session, lagersaldo och mejltid. [Touchpoints][touch] anger när status och lagersaldo uppdateras.

### Algolia och Resend

- Hur hanterar vi sökning när Algolia är otillgängligt? **Godkänd** · Products & Cart. [Söksidan][search-page] visar ett begripligt fel och en länk tillbaka till katalogen.
- Hur återställer vi synkroniseringen om en Algolia-uppdatering misslyckas efter ett lyckat köp? **Godkänd** · Products & Cart. [README][readme] beskriver hur `npm run search:index` fyller om indexet efter en misslyckad synk.
- Hur upptäcker och återhämtar vi oss från misslyckade mejlutskick utan dubbletter? **Godkänd** · Account. [Webhooken][webhook] loggar mejlfelet. [A7][prd] beskriver omskick med spärr och [mejlutskicket][send-mail] använder en fast nyckel för det automatiska utskicket.
- Hur återanvänder vi befintlig felhantering, validering och loggning? **Godkänd** · Gruppen. [Touchpoints][touch] beskriver gemensamma adapterkontrakt. [Webhooken][webhook] loggar leverantörsfelen separat.

### Adminpanel och affärslogik

- Bekräfta gruppens eget scope för adminpanelen, separat från lärarens obligatoriska krav och constraints. **Godkänd** · Account. [PRD][prd] avgränsar gruppens adminpanel i A8–A11 och under Out of scope.
- Besluta hur orderingång, omsättning och bruttovinst definieras och visas. **Godkänd** · Account. [A10–A11][prd] och [adminöversikten][admin] anger orderingång, omsättning och bruttovinst.
- Besluta hur fiktiva leverantörer, inköp, inköpspriser och lagersaldon modelleras. **Godkänd** · Account, Orders. [ER][er] beskriver leverantörer, inköp, inköpspriser och lagersaldon.
- Besluta vilka adminbehörigheter, databasändringar och gemensamma touchpoints som behövs. **Godkänd** · Account, Orders. [A8–A11][prd], [Touchpoints][touch] och [ER][er] beskriver behörighet, schema och ansvar.
- Dokumentera vilka delar som är MVP respektive out of scope. **Godkänd** · Gruppen. [PRD][prd] innehåller både leveransomfattning och Out of scope.

### Dokumentation av beslut

- Dokumentera gruppens tidigare val av embedded Stripe i PRD och tickets. **Godkänd** · Orders. [O4][prd] och [Ticket 26][t26] anger embedded Stripe.
- Säkerställ att gruppens egna adminambitioner inte sammanblandas med lärarens krav eller skapar konflikt med instruktionen om admin under Out of scope. **Godkänd** · Gruppen. Adminpanelen är frivillig i uppgiften. [AGENTS.md][agents] och [PRD][prd] beskriver gruppens val att bygga den.
- Säkerställ att samtliga relevanta beslut har motsvarande acceptance criteria och tickets. **Godkänd** · Gruppen. [PRD][prd] och [rollernas tickets][account-tickets] innehåller kriterier för beslutad scope, inklusive admin och de tre integrationerna.

**Anmärkning** · För redovisning och inlämning hänvisar Etapp 2 till den ursprungliga gruppuppgiften. Se avsnitt 13 för vilka kontroller som har underlag.

[agents]: ../../AGENTS.md
[package]: ../../package.json
[readme]: ../../README.md
[env]: ../../.env.example
[setup]: ../../db/setup.sql
[design]: ../design/README.md
[prd]: ../PRD.md
[touch]: ../PRD.md#touchpoints
[testing]: ../PRD.md#testing
[er]: ../ER.md
[prompts]: ../prompts/
[tests]: ../../tests/
[account-tickets]: ../tickets/account.md
[order-tickets]: ../tickets/orders.md
[product-tickets]: ../tickets/products.md
[t01]: ../tickets/00-day-1.md
[t12]: ../tickets/account.md#12-verify-both-customer-journeys-on-vercel
[t26]: ../verification/26-stripe-test-payment.md
[t35]: ../tickets/account.md#35-verify-all-three-integrations-on-vercel
[t54]: ../tickets/account.md#54-standardise-integration-adapters
[t55]: ../verification/55-guest-confirmation-cookie.md
[t56]: https://github.com/AlexJCodes/knas-och-krisp/pull/71
[t57]: ../verification/57-cart-lookup-zod.md
[t58]: ../tickets/account.md#ticket-58-verification-on-2026-12-10
[pr68]: https://github.com/AlexJCodes/knas-och-krisp/pull/68
[search]: ../../lib/integrations/search.ts
[payment]: ../../lib/integrations/payment.ts
[email]: ../../lib/integrations/email.ts
[send-mail]: ../../lib/send-order-confirmation.ts
[mail-template]: ../../lib/order-confirmation-email.ts
[resend]: ../../app/api/confirmation-emails/route.ts
[resend-button]: ../../app/konto/ResendConfirmationButton.tsx
[order-history]: ../../app/konto/OrderHistory.tsx
[webhook]: ../../app/api/webhooks/stripe/route.ts
[orders]: ../../app/api/orders/route.ts
[confirmation]: ../../app/%28orders%29/kassa/bekraftelse/page.tsx
[checkout]: ../../app/kassa/Checkout.tsx
[stripe-ui]: ../../app/kassa/StripePayment.tsx
[search-page]: ../../app/sok/page.tsx
[index]: ../../scripts/index-search.ts
[purchases]: ../../app/api/admin/purchases/route.ts
[admin]: ../../app/admin/page.tsx
[product-page]: ../../app/produkter/%5Bslug%5D/page.tsx
[search-test]: ../../tests/search.test.ts
[orders-test]: ../../tests/orders.test.ts
[payment-test]: ../../tests/payment-start.test.ts
[confirmation-test]: ../../tests/order-confirmation.test.ts
[resend-test]: ../../tests/confirmation-emails.test.ts
[webhook-test]: ../../tests/stripe-webhook.test.ts
[stock-sync]: ../../tests/stock-sync.test.ts
[purchases-test]: ../../tests/admin-purchases.test.ts
[sold-out]: ../../tests/sold-out.test.ts
[backlog]: improvements-stage-2.md
