import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bild from "@/components/Bild";
import Kop from "@/components/Kop";
import { hamtaProdukt } from "@/lib/shopify";
import { shop } from "@/lib/shop";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await hamtaProdukt((await params).slug))?.namn };
}

/** Haiendos texter är punktlistor i löptext: "- Leather- Made in Italy". */
const punkter = (text: string) =>
  text
    .replace(/Please do not hesitate[\s\S]*$/i, "")
    .split(/(?:^|\s*)[-–]\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s && !/^retail price/i.test(s));

export default async function ProduktSida({ params }: Props) {
  const p = await hamtaProdukt((await params).slug);
  if (!p) notFound();
  return (
    <section className="yta produkt">
      <div>
        <div className="ruta"><Bild url={p.bilder[0]} alt={p.namn} bredd={900} /></div>
        <div className="fler">{p.bilder.slice(1).map((b) => <Bild key={b} url={b} alt="" bredd={450} />)}</div>
      </div>
      <div>
        <p><Link href={`/sortiment?marke=${encodeURIComponent(p.marke)}`}>{p.marke}</Link></p>
        <h1>{p.namn}</h1>
        <Kop p={p} />
        <ul lang="en">{punkter(p.beskrivning).map((rad, i) => <li key={i}>{rad}</li>)}</ul>
        <p>Säljs och skickas av {shop.saljare.bolag}. 14 dagars ångerrätt.</p>
      </div>
    </section>
  );
}
