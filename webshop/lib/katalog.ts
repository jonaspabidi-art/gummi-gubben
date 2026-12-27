/** Typer och regler för sortimentet. Används både på servern och i webbläsaren. */
export type Variant = { id: string; namn: string; ore: number; iLager: boolean };
export type Produkt = {
  slug: string;
  namn: string;
  /** Namnet utan märke, eftersom märket visas för sig. */
  kort: string;
  marke: string;
  kategori: string;
  bilder: string[];
  butiksprisOre: number;
  varianter: Variant[];
  beskrivning?: string;
};
export type Antal = { namn: string; antal: number };

export const pris = (p: Produkt) => {
  const kopbara = p.varianter.filter((v) => v.iLager);
  return Math.min(...(kopbara.length ? kopbara : p.varianter).map((v) => v.ore));
};

/** Procent under butikspriset, avrundat nedåt. 0 om butikspris saknas. */
export const rabatt = (p: Produkt) => (p.butiksprisOre > pris(p) ? Math.floor((1 - pris(p) / p.butiksprisOre) * 100) : 0);

export function rakna(produkter: Produkt[], falt: "marke" | "kategori"): Antal[] {
  const m = new Map<string, number>();
  for (const p of produkter) m.set(p[falt], (m.get(p[falt]) ?? 0) + 1);
  return [...m].map(([namn, antal]) => ({ namn, antal })).sort((a, b) => b.antal - a.antal);
}

/** Utvalda märken först, i given ordning. Resten behåller sin ordning. */
export const framhav = (marken: Antal[], forst: string[]) => [
  ...forst.flatMap((namn) => marken.find((m) => m.namn === namn) ?? []),
  ...marken.filter((m) => !forst.includes(m.namn)),
];

export const alfabetiskt = (a: Antal, b: Antal) => a.namn.localeCompare(b.namn, "sv");

const BOKSTAV = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

/** "Small (S)", "XS. Oversized" och "48/M" ska hittas som S, XS och M. */
export function storleksfilter(p: Produkt, v: Variant): { grupp: "Kläder" | "Skor" | "Midja"; namn: string } | null {
  const bokstav = v.namn.match(/(?:^|[(/])(XXS|XS|S|M|L|XL|XXL|XXXL)(?=$|[).\s])/)?.[1];
  if (bokstav) return { grupp: "Kläder", namn: bokstav };
  if (p.kategori === "Skor" && /^(3[4-9]|4[0-9])(\.5)?$/.test(v.namn)) return { grupp: "Skor", namn: v.namn };
  const midja = p.kategori === "Byxor" && v.namn.match(/^(2[4-9]|3[0-9]|4[0-4])(\/\d+)?$/);
  return midja ? { grupp: "Midja", namn: `W${midja[1]}` } : null;
}

export const storleksordning = (a: string, b: string) => {
  const [x, y] = [BOKSTAV.indexOf(a), BOKSTAV.indexOf(b)];
  return x >= 0 && y >= 0 ? x - y : parseFloat(a.replace("W", "")) - parseFloat(b.replace("W", ""));
};

export const PRISER = [
  { id: "0-2000", namn: "Under 2 000 kr" },
  { id: "2000-4000", namn: "2 000–4 000 kr" },
  { id: "4000-7000", namn: "4 000–7 000 kr" },
  { id: "7000-", namn: "Över 7 000 kr" },
];

export type Val = { kategori: string; marke: string[]; storlek: string[]; pris: string; halva: boolean; sok: string; ordning: string };

export const lasVal = (q: URLSearchParams): Val => ({
  kategori: q.get("kategori") ?? "",
  marke: q.getAll("marke"),
  storlek: q.getAll("storlek"),
  pris: q.get("pris") ?? "",
  halva: q.get("halva") === "1",
  sok: q.get("sok") ?? "",
  ordning: q.get("ordning") ?? "",
});

export function lank(val: Partial<Val>) {
  const q = new URLSearchParams();
  if (val.kategori) q.set("kategori", val.kategori);
  val.marke?.forEach((m) => q.append("marke", m));
  val.storlek?.forEach((s) => q.append("storlek", s));
  if (val.pris) q.set("pris", val.pris);
  if (val.halva) q.set("halva", "1");
  if (val.sok) q.set("sok", val.sok);
  if (val.ordning) q.set("ordning", val.ordning);
  const s = q.toString();
  return `/sortiment${s ? `?${s}` : ""}`;
}

const slata = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[.\-&]/g, "");

export function sok(produkter: Produkt[], text: string) {
  const ord = slata(text).split(/\s+/).filter(Boolean);
  return ord.length ? produkter.filter((p) => { const t = slata(`${p.namn} ${p.marke} ${p.kategori}`); return ord.every((o) => t.includes(o)); }) : produkter;
}

/** `utom` hoppar över ett filter, så att dess egna alternativ kan räknas. */
export function filtrera(produkter: Produkt[], val: Val, utom?: keyof Val) {
  const [fran, till] = val.pris.split("-").map((n) => Number(n) * 100);
  const kvar = sok(produkter, val.sok).filter(
    (p) =>
      (utom === "kategori" || !val.kategori || p.kategori === val.kategori) &&
      (utom === "marke" || !val.marke.length || val.marke.includes(p.marke)) &&
      (utom === "pris" || !val.pris || (pris(p) >= fran && (!till || pris(p) < till))) &&
      (!val.halva || rabatt(p) >= 50) &&
      (utom === "storlek" || !val.storlek.length || p.varianter.some((v) => v.iLager && val.storlek.includes(storleksfilter(p, v)?.namn ?? ""))),
  );
  if (val.ordning === "lagst") return kvar.sort((a, b) => pris(a) - pris(b));
  if (val.ordning === "hogst") return kvar.sort((a, b) => pris(b) - pris(a));
  if (val.ordning === "rabatt") return kvar.sort((a, b) => rabatt(b) - rabatt(a));
  return kvar;
}
