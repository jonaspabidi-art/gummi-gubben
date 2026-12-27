import Link from "next/link";
import Bild from "@/components/Bild";
import Kort from "@/components/Kort";
import { hamtaProdukter } from "@/lib/shopify";

export const revalidate = 300;

export default async function Hem() {
  const produkter = await hamtaProdukter();
  const antal = new Map<string, number>();
  for (const p of produkter) if (p.marke !== "Övriga") antal.set(p.marke, (antal.get(p.marke) ?? 0) + 1);
  const marken = [...antal].sort((a, b) => b[1] - a[1]).slice(0, 16);
  // Tre nyheter från olika kategorier.
  const visas = produkter.filter((p, i) => produkter.findIndex((q) => q.kategori === p.kategori) === i).slice(0, 3);
  return (
    <>
      <section className="hero">
        <div>
          <h1>Lyxmärken till lägre pris</h1>
          <p>{produkter.length} varor i lager just nu, från Amiri till Louis Vuitton.</p>
          <Link className="knapp ljus" href="/sortiment">Se hela sortimentet</Link>
        </div>
        <div className="nytt">
          {visas.map((p) => (
            <Link key={p.slug} href={`/produkt/${p.slug}`}><Bild url={p.bilder[0]} alt={p.namn} bredd={500} /></Link>
          ))}
        </div>
      </section>
      <section className="yta">
        <h2>Nyinkommet</h2>
        <div className="rutnat">{produkter.slice(0, 12).map((p) => <Kort key={p.slug} p={p} />)}</div>
      </section>
      <section className="yta">
        <h2>Märken</h2>
        <div className="flikar">
          {marken.map(([m]) => <Link key={m} href={`/sortiment?marke=${encodeURIComponent(m)}`}>{m}</Link>)}
        </div>
      </section>
    </>
  );
}
