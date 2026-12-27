"use client";
import { useSyncExternalStore } from "react";

/** Pris och namn är en kopia för visning. Kassan använder alltid Haiendos aktuella pris. */
export type Vara = { id: string; namn: string; storlek: string; ore: number; slug: string; bild: string };
export type Rad = Vara & { antal: number };
const NYCKEL = "varukorg";
const TOM: Rad[] = [];
let cache: { text: string | null; rader: Rad[] } = { text: null, rader: TOM };
const lyssnare = new Set<() => void>();

function las(): Rad[] {
  const text = localStorage.getItem(NYCKEL);
  if (text !== cache.text) {
    let rader = TOM;
    try {
      const v = JSON.parse(text ?? "[]");
      if (Array.isArray(v)) rader = v.filter((r) => typeof r?.id === "string" && r.antal > 0);
    } catch {}
    cache = { text, rader };
  }
  return cache.rader;
}

function spara(rader: Rad[]) {
  localStorage.setItem(NYCKEL, JSON.stringify(rader));
  lyssnare.forEach((f) => f());
}

export const andraAntal = (id: string, antal: number) =>
  spara(las().flatMap((r) => (r.id !== id ? [r] : antal > 0 ? [{ ...r, antal: Math.min(antal, 10) }] : [])));

export function laggTill(vara: Vara) {
  const finns = las().find((r) => r.id === vara.id);
  if (finns) andraAntal(vara.id, finns.antal + 1);
  else spara([...las(), { ...vara, antal: 1 }]);
}

export const useVarukorg = () =>
  useSyncExternalStore(
    (f) => {
      lyssnare.add(f);
      window.addEventListener("storage", f);
      return () => {
        lyssnare.delete(f);
        window.removeEventListener("storage", f);
      };
    },
    las,
    () => TOM,
  );
