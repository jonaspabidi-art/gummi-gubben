"use client";
import { useSyncExternalStore } from "react";

/** Liten lista i webbläsarens lagring som alla komponenter kan läsa. */
function lista<T>(nyckel: string, giltig: (v: T) => boolean) {
  const TOM: T[] = [];
  let text: string | null = null;
  let varde = TOM;
  const lyssnare = new Set<() => void>();
  function las() {
    let nu = text;
    try { nu = localStorage.getItem(nyckel); } catch { return varde; }
    if (nu !== text) {
      text = nu;
      try {
        const v = JSON.parse(nu ?? "[]");
        varde = Array.isArray(v) ? v.filter(giltig) : TOM;
      } catch { varde = TOM; }
    }
    return varde;
  }
  function spara(ny: T[]) {
    varde = ny;
    text = JSON.stringify(ny);
    try { localStorage.setItem(nyckel, text); } catch {}
    lyssnare.forEach((f) => f());
  }
  const folj = (f: () => void) => {
    lyssnare.add(f);
    window.addEventListener("storage", f);
    return () => { lyssnare.delete(f); window.removeEventListener("storage", f); };
  };
  return { las, spara, use: () => useSyncExternalStore(folj, las, () => TOM) };
}

/** Namn och pris är en kopia för visning. Kassan använder alltid Haiendos aktuella pris. */
export type Rad = { id: string; namn: string; marke: string; storlek: string; ore: number; slug: string; bild: string; antal: number };

const varukorg = lista<Rad>("lapell-varukorg", (r) => typeof r?.id === "string" && r.antal > 0);
const sparat = lista<string>("lapell-sparat", (s) => typeof s === "string");

export const useVarukorg = varukorg.use;
export const useSparat = sparat.use;

export const andraAntal = (id: string, antal: number) =>
  varukorg.spara(varukorg.las().flatMap((r) => (r.id !== id ? [r] : antal > 0 ? [{ ...r, antal: Math.min(antal, 10) }] : [])));

export function laggTill(vara: Omit<Rad, "antal">) {
  const finns = varukorg.las().find((r) => r.id === vara.id);
  if (finns) andraAntal(vara.id, finns.antal + 1);
  else varukorg.spara([...varukorg.las(), { ...vara, antal: 1 }]);
}

export const vaxlaSparad = (slug: string) => {
  const nu = sparat.las();
  sparat.spara(nu.includes(slug) ? nu.filter((s) => s !== slug) : [slug, ...nu]);
};

/** Vilken panel som är öppen. */
export type PanelNamn = "marken" | "sok" | "varukorg" | "filter";
let oppen: PanelNamn | null = null;
const panelLyssnare = new Set<() => void>();
export const visaPanel = (p: PanelNamn | null) => { oppen = p; panelLyssnare.forEach((f) => f()); };
export const usePanel = () =>
  useSyncExternalStore((f) => { panelLyssnare.add(f); return () => { panelLyssnare.delete(f); }; }, () => oppen, () => null);
