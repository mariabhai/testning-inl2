# E2E-tester för Knas & Krisp

Knas & Krisp är en webbshop för chips med oväntade smaker. I den här uppgiften testar jag användarflöden i projektet med Playwright.

## Verktyg och kvalitetssäkring

- **Playwright:** kör E2E-tester i webbläsaren för att kontrollera vad användaren kan göra och se.
- **Biome:** granskar kod och formatering med linting.
- **Codex:** har hjälpt till att skriva och felsöka testerna. Testerna och resultaten har sedan granskats.

## Kom igång

Projektet behöver Node.js 22, npm och en lokal testmiljö enligt `.env.example`. Använd en testdatabas med minst en produkt i lager. För kassatestet behövs även `GUEST_ORDER_SECRET` i den lokala miljön. Använd inte produktionsdata.

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

Playwright startar utvecklingsservern automatiskt om den inte redan körs på port 3000. Om servern redan körs använder Playwright den och dess miljöinställningar.

För att kontrollera koden med Biome:

```bash
npm run lint
```

## Vad testas?

Testerna finns i `e2e/` och kontrollerar att en besökare kan:

- öppna en produktsida från katalogen,
- lägga en produkt i varukorgen, öka antalet och ta bort produkten,
- få ett felmeddelande i kassan när kontaktuppgifter saknas – ett negativt testfall,
- se att sökfältet accepterar text men inte bara mellanslag,
- läsa rubriken på sidan Vår historia.

Kassatestet genomför ingen betalning och skapar ingen beställning.

## Rött test till grönt

För att visa att ett test kan upptäcka en bugg ändrades varukorgens plusknapp tillfälligt så att den ökade antalet med två i stället för ett. Testet blev rött: varukorgen visade tre produkter när den skulle visa två. När ändringen återställdes gick samma test grönt. Buggen var avsiktligt införd och finns inte kvar.

## AI och granskning

Jag använde Codex som stöd för att ta fram och felsöka E2E-testerna. Ett av testförslagen behövde ändras eftersom produktnamnet visades med versaler i katalogen men med vanlig stavning i varukorgen. Testet misslyckades därför trots att rätt produkt visades. Väljaren för kassans felmeddelande behövde också göras mer specifik eftersom sidan hade flera element med samma roll.

Arbetet visade att ett rött test inte alltid betyder att det är fel i appen. Felet kan också finnas i testet, som när testet jämförde produktnamn med olika stora och små bokstäver. Det kan även bero på testmiljön: kassatestet behövde en miljöinställning innan appen kunde validera kontaktuppgifterna. Därför undersökte jag orsaken innan jag ändrade appens kod.
