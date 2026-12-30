# Knas & Krisp – inlämning 2

Knas & Krisp är en webbshop för chips som jag jobbat med tidigare. I den här uppgiften har jag lagt till tester för frakten, varukorgen, kassan och mejlet som skickas efter ett köp.

## Kör testerna

Med Node.js 22 kan du installera projektet och köra alla tio tester med de här kommandona.

```bash
npm ci
npm test
```

När beroendena är installerade går testerna att köra utan internet, databas eller lokal server. De behöver ingen `.env`-fil.

Om du vill köra en del i taget kan du använda `npm test -- tests/unit` för enhetstesterna eller `npm test -- tests/integration` för integrationstesterna.

De äldre testerna har kvar egna kommandon. `npm run test:db` kör testerna som behöver appen och testmiljön. `npm run test:e2e` kör de tidigare Playwright-testerna och kräver också Chromium (`npx playwright install chromium`).

## Testtabell

| Testfil | Typ | Vad testas | Vad mockas |
| --- | --- | --- | --- |
| [shipping.test.ts](tests/unit/shipping.test.ts) | Enhet, 5 fall | När frakten kostar 49 kr och när den blir gratis, bland annat precis vid gränsen 350 kr | Inget |
| [cart-route.test.ts](tests/integration/cart-route.test.ts) | Integration, 2 fall | Vad API:t svarar när en vara saknas eller ett produkt-ID är ogiltigt | `getCartProducts`, funktionen som hämtar varorna |
| [order-confirmation.test.ts](tests/integration/order-confirmation.test.ts) | Integration, 1 fall | Att ordermejlet får rätt adress, ordernummer och totalsumma | Databasfunktionen `sql` och anropet till mejltjänsten Resend via `fetch` |
| [checkout-phone.test.ts](tests/integration/checkout-phone.test.ts) | Integration, 2 fall | Kassan accepterar samma mobilnummer med vanligt och hårt blanksteg | Databas, inloggad användare och start av betalning |

## Buggen i kassan

Kassan klagade på ett mobilnummer som såg ut som `070 123 45 67`. Det visade sig att blanksteget efter `070` var ett hårt blanksteg. Det ser ut som ett vanligt mellanrum, men är ett annat tecken.

I `checkout-phone.test.ts` prövades samma nummer med båda sorternas blanksteg. Testfallet med hårt blanksteg blev rött eftersom kassan svarade `400` och visade ett fel vid telefonfältet. Koden tog bort vanliga blanksteg före kontrollen men lämnade kvar det hårda. Efter att kassan började hoppa över båda sorterna gick samma test grönt. Båda fallen gav då `201` i testet, där databasen och betalningen är mockade.

## Reflektion

Mockning passar när jag vill testa vad appen gör med ett visst svar från ett API. I mejltestet kunde jag kontrollera adressen och totalsumman utan att skicka något mejl. Om jag vill veta om ett riktigt mejl kommer fram behöver jag testa med Resend också. Frakttestet är enklare, eftersom jag bara behöver ge funktionen ett belopp och kontrollera svaret. Jag använde Codex som stöd för att skriva testerna och förstå varför kassan klagade på telefonnumret. Jag tittade på vad testet faktiskt fick för svar och jämförde de två numren. Det hjälpte mig att se hur ett tecken som knappt går att skilja från ett vanligt mellanrum kunde få hela beställningen att stanna.

## Gröna testkörningar

Bilderna visar utskrifterna från två separata körningar av Vitest.

![Enhetstester i Vitest, fem godkända](docs/testresultat/enhetstester.png)

![Integrationstester i Vitest, fem godkända](docs/testresultat/integrationstester.png)
