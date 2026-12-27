"use client";
import Link from "next/link";
import { useState } from "react";
import { kr } from "@/lib/pris";
import { andraAntal, useVarukorg } from "@/lib/varukorg";
import Bild from "./Bild";

export default function Korg({ oppen, saljare }: { oppen: boolean; saljare: string }) {
  const rader = useVarukorg();
  const [fel, setFel] = useState("");
  const [laddar, setLaddar] = useState(false);
  if (!rader.length) return <p>Varukorgen är tom. <Link href="/sortiment">Se sortimentet</Link></p>;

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
    <div className="korg">
      <ul>
        {rader.map((r) => (
          <li key={r.id}>
            <Bild url={r.bild} alt="" bredd={90} />
            <div><Link href={`/produkt/${r.slug}`}>{r.namn}</Link><p>Storlek: {r.storlek}</p></div>
            <div className="antal">
              <button aria-label={`Minska antal ${r.namn}`} onClick={() => andraAntal(r.id, r.antal - 1)}>−</button>
              <span>{r.antal}</span>
              <button aria-label={`Öka antal ${r.namn}`} disabled={r.antal >= 10} onClick={() => andraAntal(r.id, r.antal + 1)}>+</button>
            </div>
            <span className="pris">{kr(r.ore * r.antal)}</span>
          </li>
        ))}
      </ul>
      <aside>
        <dl>
          <dt>Varor inkl. moms</dt><dd><strong>{kr(rader.reduce((s, r) => s + r.ore * r.antal, 0))}</strong></dd>
          <dt>Frakt</dt><dd>Visas i kassan</dd>
        </dl>
        <button className="knapp" onClick={betala} disabled={laddar || !oppen}>{laddar ? "Öppnar kassan…" : "Till kassan"}</button>
        <p>{oppen ? `Du betalar i ${saljare}s kassa. ${saljare} säljer och skickar varorna.` : "Kassan är inte öppen än."}</p>
        {fel && <p role="alert">{fel}</p>}
        <p><Link href="/villkor">Köpvillkor och ångerrätt</Link></p>
      </aside>
    </div>
  );
}
