import type { Produkt } from "./katalog";

/** Byter adress utan att ladda om. Next håller useSearchParams i synk. */
export const bytAdress = (adress: string) => window.history.replaceState(null, "", adress);

let katalog: Promise<Produkt[]> | undefined;
/** Hela sortimentet, för sök och sparade varor. Hämtas först när det behövs. */
export const hamtaKatalog = () =>
  (katalog ??= fetch("/api/katalog").then((r) => {
    if (!r.ok) throw new Error("Katalogen kunde inte hämtas");
    return r.json();
  }).catch((e) => { katalog = undefined; throw e; }));
