"use client";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { lank, pris, type Antal, type Produkt } from "@/lib/katalog";
import { visaPanel } from "@/lib/lagring";
import { kr } from "@/lib/pris";
import Bild from "./Bild";
import Ikon from "./Ikon";

export type Skylt = Antal & { p: Produkt };

/** Ett märke per vy. Man sveper, eller väljer i raden under. */
export default function Hero({ skyltar }: { skyltar: Skylt[] }) {
  const [i, setI] = useState(0);
  const bana = useRef<HTMLDivElement>(null);
  const flikar = useRef<HTMLDivElement>(null);

  function folj() {
    const b = bana.current!;
    const ny = Math.round(b.scrollLeft / b.clientWidth);
    if (ny === i) return;
    setI(ny);
    const flik = flikar.current?.children[ny] as HTMLElement | undefined;
    if (flik) flikar.current!.scrollTo({ left: flik.offsetLeft - flikar.current!.clientWidth / 2 + flik.clientWidth / 2, behavior: "smooth" });
  }
  const ga = (j: number) => bana.current?.scrollTo({ left: j * bana.current.clientWidth, behavior: "smooth" });

  return (
    <section className="hero" aria-label="Utvalda märken">
      <h1 className="dold">Lyxmärken i lager</h1>
      <div className="bana" ref={bana} onScroll={folj}>
        {skyltar.map((s, j) => (
          <article key={s.namn} className={`vy ton${j % 5}`} style={{ "--tecken": Math.max(5, s.namn.length) } as CSSProperties} inert={i !== j}>
            <h2>{s.namn}</h2>
            <Link className="vara" href={`/produkt/${s.p.slug}`} aria-label={s.p.namn}>
              <Bild url={s.p.bilder[0]} bredd={800} direkt={Math.abs(i - j) < 2} />
            </Link>
            <div className="info">
              <Link href={`/produkt/${s.p.slug}`}><span>{s.p.kort}</span><b className="pris">{kr(pris(s.p))}</b></Link>
              <Link className="knapp" href={lank({ marke: [s.namn] })}>{s.antal} varor från {s.namn}</Link>
            </div>
          </article>
        ))}
      </div>
      <div className="heronav">
        <div className="heroflikar" ref={flikar}>
          {skyltar.map((s, j) => <button key={s.namn} aria-pressed={i === j} onClick={() => ga(j)}>{s.namn}</button>)}
          <button onClick={() => visaPanel("marken")}>Alla märken</button>
        </div>
        <div className="pilar">
          <button className="ikonknapp bak" aria-label="Föregående märke" disabled={i === 0} onClick={() => ga(i - 1)}><Ikon namn="pil" /></button>
          <button className="ikonknapp" aria-label="Nästa märke" disabled={i === skyltar.length - 1} onClick={() => ga(i + 1)}><Ikon namn="pil" /></button>
        </div>
      </div>
    </section>
  );
}
