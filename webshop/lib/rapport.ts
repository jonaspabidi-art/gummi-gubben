export type Underlag = { salj: number; ater: number; moms: number; antal: number };

/** Midnatt i Stockholm den första i månaden, som ISO-tid. */
function manadsstart(ar: number, manad: number) {
  const utc = Date.UTC(ar, manad - 1, 1);
  const timme = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Stockholm", hour: "2-digit", hourCycle: "h23" }).format(utc),
  );
  return new Date(utc - timme * 3_600_000).toISOString();
}

/** "2026-12" → [start, slut) */
export function period(manad: string): [string, string] | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(manad);
  if (!m) return null;
  const [ar, nr] = [Number(m[1]), Number(m[2])];
  return [manadsstart(ar, nr), nr === 12 ? manadsstart(ar + 1, 1) : manadsstart(ar, nr + 1)];
}

/** Vinst = försäljning efter återbetalningar, utan moms, minus kostnader. */
export function beraknaAndel(u: Underlag, kostnadOre: number, procent: number) {
  const vinst = u.salj - u.ater - u.moms - kostnadOre;
  return { vinst, andel: Math.max(0, Math.round((vinst * procent) / 100)) };
}
