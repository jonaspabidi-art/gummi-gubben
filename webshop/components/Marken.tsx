"use client";
import Link from "next/link";
import { useState } from "react";
import { alfabetiskt, lank, type Antal } from "@/lib/katalog";

/** Alla märken A–Ö, med snabbfilter. */
export default function Marken({ marken }: { marken: Antal[] }) {
  const [q, setQ] = useState("");
  const kvar = marken.filter((m) => m.namn !== "Övriga" && m.namn.toLowerCase().includes(q.trim().toLowerCase())).sort(alfabetiskt);
  const bokstaver = [...new Set(kvar.map((m) => m.namn[0]))];
  return (
    <>
      <input className="stortfalt" type="search" aria-label="Hitta märke" placeholder="Hitta märke" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="alfabet">
        {bokstaver.map((b) => (
          <section key={b}>
            <h3>{b}</h3>
            <ul>
              {kvar.filter((m) => m.namn[0] === b).map((m) => (
                <li key={m.namn}><Link href={lank({ marke: [m.namn] })}>{m.namn} <small>{m.antal}</small></Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!kvar.length && <p>Inget märke matchar.</p>}
    </>
  );
}
