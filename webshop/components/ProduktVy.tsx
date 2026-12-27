"use client";
import Link from "next/link";
import { useState, useRef } from "react";
import { lank, pris, rabatt, type Produkt } from "@/lib/katalog";
import { laggTill, visaPanel } from "@/lib/lagring";
import { kr } from "@/lib/pris";
import Bild from "./Bild";
import Kort from "./Kort";
import Spara from "./Spara";
import Tillbaka from "./Tillbaka";

/** Haiendos texter är punktlistor i löptext: "- Leather- Made in Italy". */
const punkter = (text: string) =>
  text
    .replace(/Please do not hesitate[\s\S]*$/i, "")
    .split(/(?:^|\s*)[-–]\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s && !/^retail price/i.test(s));

type Props = { p: Produkt; fler: Produkt[]; saljare: string };

export default function ProduktVy({ p, fler, saljare }: Props) {
  const enda = p.varianter.length === 1 && p.varianter[0].iLager ? p.varianter[0].id : "";
  const [id, setId] = useState(enda);
  const [saknas, setSaknas] = useState(false);
  const storlekar = useRef<HTMLFieldSetElement>(null);
  const vald = p.varianter.find((v) => v.id === id);
  const finns = p.varianter.some((v) => v.iLager);
  const av = rabatt(p);
  const rader = punkter(p.beskrivning ?? "");

  function lagg() {
    if (!vald) { setSaknas(true); storlekar.current?.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    laggTill({ id, namn: p.kort, marke: p.marke, storlek: vald.namn, ore: vald.ore, slug: p.slug, bild: p.bilder[0] });
    visaPanel("varukorg");
  }

  return (
    <>
      <nav className="smulor" aria-label="Du är här">
        <Tillbaka klass="bakat" annars={lank({ marke: [p.marke] })}>Tillbaka</Tillbaka>
        <Link href={lank({ marke: [p.marke] })}>{p.marke}</Link>
        <Link href={lank({ marke: [p.marke], kategori: p.kategori })}>{p.kategori} från {p.marke}</Link>
      </nav>
      <section className="produkt">
        <div className="galleri">{p.bilder.map((b, i) => <div className="ruta" key={b}><Bild url={b} alt={i ? "" : p.namn} bredd={900} direkt={!i} /></div>)}</div>
        <div className="kop">
          <Link className="markeslank" href={lank({ marke: [p.marke] })}>{p.marke}</Link>
          <h1>{p.kort}</h1>
          <p className="pris stor">{kr(vald?.ore ?? pris(p))}</p>
          {av > 0 && <p className="dampad">Butikspris {kr(p.butiksprisOre)}, du betalar {av} % mindre</p>}
          <fieldset ref={storlekar} aria-invalid={saknas}>
            <legend>{saknas ? "Välj en storlek först" : "Storlek"}</legend>
            {p.varianter.map((v) => (
              <button key={v.id} type="button" disabled={!v.iLager} aria-pressed={v.id === id} onClick={() => { setId(v.id); setSaknas(false); }}>{v.namn}</button>
            ))}
          </fieldset>
          <div className="kopknapp">
            <button className="knapp" disabled={!finns} onClick={lagg}>{finns ? "Lägg i varukorgen" : "Slutsåld"}</button>
            <Spara slug={p.slug} namn={p.namn} />
          </div>
          {rader.length > 0 && <details open><summary>Om varan</summary><ul lang="en">{rader.map((r, i) => <li key={i}>{r}</li>)}</ul></details>}
          <details><summary>Leverans och retur</summary><p>{saljare} säljer och skickar varan. Frakten visas i kassan. Du har 14 dagars ångerrätt. <Link href="/villkor">Läs villkoren</Link></p></details>
        </div>
      </section>
      {fler.length > 0 && (
        <section className="yta">
          <h2>Mer från {p.marke}</h2>
          <div className="skena">{fler.map((q) => <Kort key={q.slug} p={q} />)}</div>
        </section>
      )}
    </>
  );
}
