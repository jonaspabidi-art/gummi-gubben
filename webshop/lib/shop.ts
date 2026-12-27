export const shop = {
  namn: "Lapell",
  /** Märken som visas först i hero, märkesrutor och sök. Därefter följer de med flest varor. */
  framhavda: ["Moncler", "Golden Goose", "Dior", "Louis Vuitton"],
  /** Varor vars bild har fläckar eller liknande. De säljs som vanligt men används inte som skyltbild. */
  ejSkyltbild: ["moncler-monaco-leather-sneaker", "moncler-alodie-sneaker-women"],
  /** Vara som visas i märkesrutan, per märke. Är den slutsåld väljs en annan automatiskt. */
  rutbild: { Moncler: "moncler-sergesta-hooded-down-jacket" } as Record<string, string>,
  /** Sätts till true när Haiendo har godkänt kopplingen och varornas äkthet är styrkt. */
  kassaOppen: false,
  /** Märker varje order i Haiendos Shopify, så att månadsrapporten hittar rätt köp. Ändra inte efter öppning. */
  kanal: "Lapell",
  shopify: { doman: "haiendo.myshopify.com", version: "2026-10" },
  saljare: {
    bolag: "Haiendo AB",
    orgnr: "559230-4868",
    adress: "Box 167, 201 21 Malmö",
    epost: "store@haiendo-shop.com",
  },
};
