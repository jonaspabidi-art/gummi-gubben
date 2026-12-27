"use client";
import { alfabetiskt, filtrera, PRISER, rakna, storleksfilter, storleksordning, type Produkt, type Val } from "@/lib/katalog";

type Props = { produkter: Produkt[]; val: Val; satt: (v: Partial<Val>) => void };
const vaxla = (l: string[], v: string) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

export default function Filter({ produkter, val, satt }: Props) {
  const marken = rakna(filtrera(produkter, val, "marke"), "marke");
  for (const m of val.marke) if (!marken.some((x) => x.namn === m)) marken.push({ namn: m, antal: 0 });
  // Valda märken först, sedan A–Ö.
  marken.sort((a, b) => Number(val.marke.includes(b.namn)) - Number(val.marke.includes(a.namn)) || alfabetiskt(a, b));

  const grupper = new Map<string, Set<string>>();
  for (const p of filtrera(produkter, val, "storlek"))
    for (const v of p.varianter) {
      const s = v.iLager && storleksfilter(p, v);
      if (s) grupper.set(s.grupp, (grupper.get(s.grupp) ?? new Set()).add(s.namn));
    }

  return (
    <div className="filter">
      <details open>
        <summary>Märke</summary>
        <div className="kryssrutor">
          {marken.map((m) => (
            <label key={m.namn}>
              <input type="checkbox" checked={val.marke.includes(m.namn)} onChange={() => satt({ marke: vaxla(val.marke, m.namn) })} />
              <span>{m.namn}</span><small>{m.antal}</small>
            </label>
          ))}
        </div>
      </details>
      {grupper.size > 0 && (
        <details open>
          <summary>Storlek</summary>
          {["Kläder", "Skor", "Midja"].filter((g) => grupper.has(g)).map((g) => (
            <fieldset key={g}>
              <legend>{g}</legend>
              {[...grupper.get(g)!].sort(storleksordning).map((s) => (
                <button key={s} type="button" aria-pressed={val.storlek.includes(s)} onClick={() => satt({ storlek: vaxla(val.storlek, s) })}>{s}</button>
              ))}
            </fieldset>
          ))}
        </details>
      )}
      <details open>
        <summary>Pris</summary>
        <div className="kryssrutor">
          {PRISER.map((p) => (
            <label key={p.id}>
              <input type="checkbox" checked={val.pris === p.id} onChange={() => satt({ pris: val.pris === p.id ? "" : p.id })} />
              <span>{p.namn}</span>
            </label>
          ))}
          <label>
            <input type="checkbox" checked={val.halva} onChange={() => satt({ halva: !val.halva })} />
            <span>Halva butikspriset eller mindre</span>
          </label>
        </div>
      </details>
    </div>
  );
}
