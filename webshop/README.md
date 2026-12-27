# Webshop

Fristående butik som säljer Haiendo AB:s varor. Körs med `npm install && npm run dev` i den här mappen. Sätt rotmappen till `webshop` vid driftsättning.

- **Produkter, pris och lager** hämtas från Haiendos Shopify (`lib/shopify.ts`).
- **Betalning** sker i Haiendos Shopify-kassa, så pengarna går direkt till Haiendo. Varje order får attributet `Kanal`.
- **Månadsrapporten** på `/rapport` räknar ihop de ordrarna. Den kräver variablerna i `.env.example`.

## Innan butiken öppnar
1. Haiendo godkänner kopplingen och kan styrka varornas äkthet.
2. Sätt namn, `kanal` och org.nr i `lib/shop.ts`.
3. Sätt `kassaOppen: true`.
