import Link from "next/link";
import { kr } from "@/lib/pris";
import type { Produkt } from "@/lib/shopify";
import Bild from "./Bild";

export default function Kort({ p }: { p: Produkt }) {
  const priser = p.varianter.filter((v) => v.iLager).map((v) => v.ore);
  const pris = Math.min(...priser);
  return (
    <Link href={`/produkt/${p.slug}`} className="kort" prefetch={false}>
      <div className="ruta"><Bild url={p.bilder[0]} alt="" bredd={400} /></div>
      <h3>{p.namn}</h3>
      <p className="pris">{priser.some((o) => o !== pris) && "Från "}{kr(pris)}</p>
      {p.butiksprisOre > pris && <p className="litet">Butikspris {kr(p.butiksprisOre)}</p>}
    </Link>
  );
}
