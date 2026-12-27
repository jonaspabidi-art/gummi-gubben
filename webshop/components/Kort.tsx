import Link from "next/link";
import { pris, rabatt, type Produkt } from "@/lib/katalog";
import { kr } from "@/lib/pris";
import Bild from "./Bild";
import Spara from "./Spara";

export default function Kort({ p }: { p: Produkt }) {
  const lager = p.varianter.filter((v) => v.iLager);
  const olika = lager.some((v) => v.ore !== pris(p));
  const av = rabatt(p);
  return (
    <article className="kort">
      <Link href={`/produkt/${p.slug}`} prefetch={false}>
        <div className="ruta">
          <Bild url={p.bilder[0]} bredd={420} />
          {p.bilder[1] && <Bild url={p.bilder[1]} bredd={420} klass="andra" />}
        </div>
        <h3><b>{p.marke}</b> {p.kort}</h3>
        <p className="pris">
          {olika && "Från "}{kr(pris(p))}
          {av >= 10 && <em>{av} % under butikspris</em>}
        </p>
        <p className="storlekar">{lager.map((v) => v.namn).join("  ")}</p>
      </Link>
      <Spara slug={p.slug} namn={p.namn} />
    </article>
  );
}
