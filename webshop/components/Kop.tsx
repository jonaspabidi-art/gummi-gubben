"use client";
import Link from "next/link";
import { useState } from "react";
import { kr } from "@/lib/pris";
import type { Produkt } from "@/lib/shopify";
import { laggTill } from "@/lib/varukorg";

export default function Kop({ p }: { p: Produkt }) {
  const { varianter } = p;
  const [id, setId] = useState(varianter.length === 1 && varianter[0].iLager ? varianter[0].id : "");
  const [lagd, setLagd] = useState(false);
  const vald = varianter.find((v) => v.id === id);
  const pris = vald?.ore ?? Math.min(...varianter.map((v) => v.ore));

  function lagg() {
    if (!vald) return;
    laggTill({ id, namn: p.namn, storlek: vald.namn, ore: vald.ore, slug: p.slug, bild: p.bilder[0] });
    setLagd(true);
  }

  return (
    <div className="kop">
      <p className="pris stor">{kr(pris)}</p>
      {p.butiksprisOre > pris && <p className="litet">Butikspris {kr(p.butiksprisOre)}</p>}
      <fieldset>
        <legend>Storlek</legend>
        {varianter.map((v) => (
          <button key={v.id} type="button" disabled={!v.iLager} aria-pressed={v.id === id} onClick={() => { setId(v.id); setLagd(false); }}>
            {v.namn}
          </button>
        ))}
      </fieldset>
      <button className="knapp" disabled={!vald} onClick={lagg}>
        {vald ? "Lägg i varukorgen" : varianter.some((v) => v.iLager) ? "Välj storlek först" : "Slutsåld"}
      </button>
      <p role="status">{lagd && <>Tillagd. <Link href="/varukorg">Gå till varukorgen</Link></>}</p>
    </div>
  );
}
