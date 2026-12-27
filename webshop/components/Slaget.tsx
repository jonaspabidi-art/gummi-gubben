"use client";
import Link from "next/link";
import { useState } from "react";
import { lank, pris, type Antal, type Produkt } from "@/lib/katalog";
import { visaPanel } from "@/lib/lagring";
import { kr } from "@/lib/pris";
import Bild from "./Bild";

export type Skylt = Antal & { p: Produkt };

/** Startsidans märkesväljare: kavajen öppnas och visar en vara från märket man valt. */
export default function Slaget({ skyltar, totalt }: { skyltar: Skylt[]; totalt: number }) {
  const [i, setI] = useState(0);
  const vald = skyltar[i];
  return (
    <section className="slaget">
      <div className="valjare">
        <h1>Välj ditt märke</h1>
        <ul>
          {skyltar.map((s, j) => (
            <li key={s.namn}>
              <button aria-pressed={i === j} onClick={() => setI(j)}>{s.namn}</button>
            </li>
          ))}
        </ul>
        <div className="handling">
          <Link className="knapp foder" href={lank({ marke: [vald.namn] })}>Se {vald.antal} från {vald.namn}</Link>
          <button className="textknapp" onClick={() => visaPanel("marken")}>Alla märken A–Ö</button>
        </div>
        <p className="dampad">{totalt} varor i lager. Säljs och skickas av Haiendo AB.</p>
      </div>
      <div className="kavaj">
        <Link href={`/produkt/${vald.p.slug}`} className="innehall" key={vald.p.slug}>
          <Bild url={vald.p.bilder[0]} alt={vald.p.namn} bredd={600} direkt />
        </Link>
        <svg viewBox="0 0 800 760" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <defs>
            <linearGradient id="tyg" x1=".55" x2="1"><stop stopColor="#17181c" /><stop offset="1" stopColor="#202229" /></linearGradient>
            <linearGradient id="siden" x1="0" x2="1" y2="1"><stop stopColor="#3b3e48" /><stop offset="1" stopColor="#24262d" /></linearGradient>
          </defs>
          {[undefined, "matrix(-1 0 0 1 800 0)"].map((spegel, n) => (
            <g key={n} transform={spegel}>
              <path fill="url(#tyg)" d="M-400 0H70L401 690V760H-400Z" />
              <path fill="#0c0d10" opacity=".5" d="M20 0H70L401 690 90 352Z" />
              <path fill="url(#siden)" d="M-14 0H70L401 690 62 334 146 296 40 214Z" />
              <path fill="none" stroke="#5a5e6b" strokeWidth="1.500" d="M70 0 401 690" />
            </g>
          ))}
          <path stroke="#0c0d10" strokeWidth="2" d="M401 690V760" />
          <circle cx="424" cy="722" r="13" fill="#3b3e48" stroke="#0c0d10" />
        </svg>
        <Link href={`/produkt/${vald.p.slug}`} className="lapp">
          <b>{vald.namn}</b><span>{vald.p.kort}</span><span className="pris">{kr(pris(vald.p))}</span>
        </Link>
      </div>
    </section>
  );
}
