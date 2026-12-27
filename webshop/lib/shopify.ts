import "server-only";
import { shop } from "./shop";

export type Variant = { id: string; namn: string; ore: number; iLager: boolean };
export type Produkt = {
  slug: string;
  namn: string;
  marke: string;
  kategori: string;
  bilder: string[];
  butiksprisOre: number;
  varianter: Variant[];
  beskrivning: string;
};

type RaVariant = { id: string; title: string; availableForSale: boolean; price: { amount: string }; compareAtPrice: { amount: string } | null };
type RaProdukt = {
  handle: string;
  title: string;
  productType: string;
  isGiftCard: boolean;
  description?: string;
  images: { nodes: { url: string }[] };
  variants: { nodes: RaVariant[] };
};

const URL_BAS = `https://${shop.shopify.doman}`;

export async function storefront<T>(query: string, variables: object, init: RequestInit = {}): Promise<T> {
  const svar = await fetch(`${URL_BAS}/api/${shop.shopify.version}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    ...init,
  });
  const json = await svar.json();
  if (!svar.ok || json.errors) throw new Error(`Shopify ${svar.status}: ${JSON.stringify(json.errors)}`);
  return json.data;
}

const MARKEN = [
  "Acne Studios", "Alexander McQueen", "Ami Paris", "Amiri", "Audemars Piguet", "Axel Arigato", "Balenciaga", "Balmain", "Bottega Veneta",
  "Burberry", "C.P Company", "Canada Goose", "Casablanca", "Celine", "Christian Louboutin", "Dior", "Christian Dior", "Dolce & Gabbana", "Dsquared", "Fear of God",
  "Fendi", "Gallery Dept", "Givenchy", "Golden Goose", "Gucci", "Hermes", "Heron Preston", "Jacquemus", "Kiton", "Loewe", "Loro Piana",
  "Louis Vuitton", "Maison Margiela", "Moncler", "Moose Knuckles", "Needles", "Off-White", "Palm Angels", "Prada", "Rhude", "Saint Laurent",
  "Stone Island", "Toteme", "Valentino", "Versace", "Vetements",
];

const TYPER: Record<string, string> = {
  Shoes: "Skor", "T-shirts": "T-shirts", Accessories: "Accessoarer", Bags: "Väskor", Jackets: "Jackor",
  Sweatshirts: "Tröjor", Knitwear: "Tröjor", Pants: "Byxor", Shorts: "Byxor", Sunglasses: "Solglasögon", Shirts: "Skjortor",
};
// Många produkter saknar typ hos Haiendo. Då avgör namnet.
const ORD: [RegExp, string][] = [
  [/sunglasses/i, "Solglasögon"],
  [/t-?shirt|\btee\b|tank top/i, "T-shirts"],
  [/sneaker|trainer|loafer|slide|sandal|boot|shoe|derby|mule|espadrille|runner|slipper|clog|slip on|moccasin|court hi|skeleton t/i, "Skor"],
  [/jacket|coat|vest\b|parka|puffer|windbreaker|gilet|bomber/i, "Jackor"],
  [/hoodie|sweat(?!pants)|sweater|knit|cardigan|crewneck|pullover|zip.?up|jumper/i, "Tröjor"],
  [/\bjeans?\b|pants|trousers|\bshorts?\b|swimshort|swim|boxer|jogger|denim/i, "Byxor"],
  [/shirt|polo/i, "Skjortor"],
  [/card ?holder|wallet|belt(?! bag)|beanie|\bcap\b|hat\b|scarf|bracelet|necklace|ring\b|keychain|key ?holder|socks|gloves|watch|earrings|cufflinks|strap\b|goggles/i, "Accessoarer"],
  [/bag|tote|backpack|clutch|pouch|messenger|crossbody|duffle|keepall/i, "Väskor"],
];

const ore = (belopp: string) => Math.round(Number(belopp) * 100);

function tolka(p: RaProdukt): Produkt {
  const titel = p.title.replace(/\s+/g, " ").trim().replace(/^Dsuared/, "Dsquared");
  return {
    slug: p.handle,
    namn: titel,
    marke: (MARKEN.find((m) => titel.toLowerCase().startsWith(m.toLowerCase())) ?? "Övriga").replace("Christian Dior", "Dior"),
    kategori: TYPER[p.productType] ?? ORD.find(([r]) => r.test(titel))?.[1] ?? "Övrigt",
    bilder: p.images.nodes.map((b) => b.url),
    butiksprisOre: Math.max(0, ...p.variants.nodes.map((v) => ore(v.compareAtPrice?.amount ?? "0"))),
    varianter: p.variants.nodes.map((v) => ({
      id: v.id,
      namn: v.title === "Default Title" ? "One size" : v.title,
      ore: ore(v.price.amount),
      iLager: v.availableForSale,
    })),
    beskrivning: p.description ?? "",
  };
}

/** Presentkort gäller bara i Haiendos egen butik, och produkter utan bild är ofärdiga. */
const saljbar = (p: RaProdukt) => !p.isGiftCard && !/gift card/i.test(p.title) && p.images.nodes.length > 0;

const FALT = (bilder: number) => `handle title productType isGiftCard
  images(first:${bilder}){nodes{url}}
  variants(first:50){nodes{id title availableForSale price{amount} compareAtPrice{amount}}}`;

/** Allt som finns i lager, nyast först. Uppdateras var femte minut. */
export async function hamtaProdukter(): Promise<Produkt[]> {
  const alla: Produkt[] = [];
  let efter: string | null = null;
  do {
    const data: { products: { pageInfo: { hasNextPage: boolean; endCursor: string }; nodes: RaProdukt[] } } = await storefront(
      `query($efter:String) @inContext(country:SE){products(first:250,after:$efter,query:"available_for_sale:true",sortKey:CREATED_AT,reverse:true){pageInfo{hasNextPage endCursor} nodes{${FALT(1)}}}}`,
      { efter },
      { next: { revalidate: 300 } },
    );
    alla.push(...data.products.nodes.filter(saljbar).map(tolka));
    efter = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
  } while (efter);
  return alla;
}

export async function hamtaProdukt(slug: string): Promise<Produkt | null> {
  const { product } = await storefront<{ product: RaProdukt | null }>(
    `query($slug:String!) @inContext(country:SE){product(handle:$slug){description ${FALT(8)}}}`,
    { slug },
    { next: { revalidate: 60 } },
  );
  return product && saljbar(product) ? tolka(product) : null;
}

/** Skapar en varukorg hos Haiendo och returnerar adressen till deras kassa. */
export async function skapaKassa(rader: { id: string; antal: number }[]) {
  const { cartCreate: r } = await storefront<{
    cartCreate: { cart: { checkoutUrl: string; lines: { nodes: { quantity: number }[] } } | null; userErrors: { message: string }[] };
  }>(
    `mutation($input:CartInput!) @inContext(country:SE,language:SV){cartCreate(input:$input){cart{checkoutUrl lines(first:50){nodes{quantity}}} userErrors{message}}}`,
    {
      input: {
        lines: rader.map((r) => ({ merchandiseId: r.id, quantity: r.antal })),
        attributes: [{ key: "Kanal", value: shop.kanal }],
        buyerIdentity: { countryCode: "SE" },
      },
    },
    { cache: "no-store" },
  );
  const antal = r.cart?.lines.nodes.reduce((s, l) => s + l.quantity, 0) ?? 0;
  // Shopify kan sänka antalet när lagret inte räcker.
  const komplett = !r.userErrors.length && antal === rader.reduce((s, l) => s + l.antal, 0);
  return komplett && r.cart ? r.cart.checkoutUrl : null;
}
