"use client";
import Link from "next/link";
import { useState } from "react";
import { andraAntal, useVarukorg } from "@/lib/lagring";
import { kr } from "@/lib/pris";
import Bild from "./Bild";

export default function Varukorg({ oppen, saljare }: { oppen: boolean; saljare: string }) {
  const rader = useVarukorg();
  const [fel, setFel] = useState("");
  const [laddar, setLaddar] = useState(false);
  if (!rader.length) return <><p>Varukorgen är tom.</p><Link className="knapp" href="/sortiment">Se sortimentet</Link></>;

  async function betala() {
    setLaddar(true);
    setFel("");
    try {
      const svar = await fetch("/api/kassa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rader: rader.map(({ id, antal }) => ({ id, antal })) }),
      });
      const data = await svar.json();
      if (!svar.ok) throw new Error(data.fel);
      window.location.assign(data.url);
    } catch (e) {
      setFel((e instanceof Error && e.message) || "Kassan kunde inte öppnas. Försök igen.");
      setLaddar(false);
    }
  }

  return (
    <>
      <ul className="rader">
        {rader.map((r) => (
          <li key={r.id}>
            <Link href={`/produkt/${r.slug}`} className="ruta" aria-label={r.namn}><Bild url={r.bild} bredd={160} /></Link>
            <div>
              <b>{r.marke}</b>
              <p>{r.namn}</p>
              <p className="dampad">Storlek {r.storlek}</p>
              <div className="antal">
                <button aria-label={`Minska antal ${r.namn}`} onClick={() => andraAntal(r.id, r.antal - 1)}>−</button>
                <span>{r.antal}</span>
                <button aria-label={`Öka antal ${r.namn}`} disabled={r.antal >= 10} onClick={() => andraAntal(r.id, r.antal + 1)}>+</button>
              </div>
            </div>
            <span className="pris">{kr(r.ore * r.antal)}</span>
          </li>
        ))}
      </ul>
      <div className="summa">
        <p><span>Summa inkl. moms</span><b>{kr(rader.reduce((s, r) => s + r.ore * r.antal, 0))}</b></p>
        <button className="knapp" onClick={betala} disabled={laddar || !oppen}>{laddar ? "Öppnar kassan…" : "Till kassan"}</button>
        {fel && <p role="alert">{fel}</p>}
        <p className="dampad">
          {oppen ? `Frakten visas i kassan. ${saljare} tar betalt och skickar varorna.` : "Kassan är inte öppen än."} <Link href="/villkor">Köpvillkor</Link>
        </p>
      </div>
    </>
  );
}
