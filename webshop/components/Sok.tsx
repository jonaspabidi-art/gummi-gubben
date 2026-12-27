"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { lank, pris, sok, type Antal, type Produkt } from "@/lib/katalog";
import { hamtaKatalog } from "@/lib/klient";
import { kr } from "@/lib/pris";
import Bild from "./Bild";

export default function Sok({ marken, kategorier }: { marken: Antal[]; kategorier: Antal[] }) {
  const [q, setQ] = useState("");
  const [alla, setAlla] = useState<Produkt[] | null>(null);
  const [fel, setFel] = useState(false);
  useEffect(() => { hamtaKatalog().then(setAlla, () => setFel(true)); }, []);
  const text = q.trim();
  const traffar = text && alla ? sok(alla, text) : [];
  const traffMarken = text ? marken.filter((m) => m.namn.toLowerCase().includes(text.toLowerCase())).slice(0, 5) : marken.slice(0, 8);
  return (
    <>
      <input className="stortfalt" type="search" autoFocus aria-label="Sök" placeholder="Märke, plagg eller modell" value={q} onChange={(e) => setQ(e.target.value)} />
      {traffMarken.length > 0 && (
        <>
          <h3>{text ? "Märken" : "Populära märken"}</h3>
          <div className="chips">{traffMarken.map((m) => <Link key={m.namn} href={lank({ marke: [m.namn] })}>{m.namn}</Link>)}</div>
        </>
      )}
      {!text && (
        <>
          <h3>Kategorier</h3>
          <div className="chips">{kategorier.map((k) => <Link key={k.namn} href={lank({ kategori: k.namn })}>{k.namn}</Link>)}</div>
        </>
      )}
      {text && (
        <div aria-live="polite">
          <h3>{fel ? "Sökningen fungerar inte just nu." : alla ? `${traffar.length} varor` : "Söker…"}</h3>
          <ul className="soktraffar">
            {traffar.slice(0, 6).map((p) => (
              <li key={p.slug}>
                <Link href={`/produkt/${p.slug}`}>
                  <span className="ruta"><Bild url={p.bilder[0]} bredd={120} /></span>
                  <span><b>{p.marke}</b><br />{p.kort}</span>
                  <span className="pris">{kr(pris(p))}</span>
                </Link>
              </li>
            ))}
          </ul>
          {traffar.length > 6 && <Link className="knapp" href={lank({ sok: text })}>Visa alla {traffar.length}</Link>}
        </div>
      )}
    </>
  );
}
