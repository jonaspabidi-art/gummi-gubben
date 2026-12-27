import Link from "next/link";
import { framhav, lank, rabatt, rakna, type Produkt } from "@/lib/katalog";
import { shop } from "@/lib/shop";
import AllaMarken from "./AllaMarken";
import Bild from "./Bild";
import Ikon from "./Ikon";
import Kort from "./Kort";
import Hero, { type Skylt } from "./Hero";

export default function Hem({ produkter }: { produkter: Produkt[] }) {
  const marken = framhav(rakna(produkter, "marke"), shop.framhavda).filter((m) => m.namn !== "Övriga");
  const kategorier = rakna(produkter, "kategori").filter((k) => k.namn !== "Övrigt");
  const forsta = (kategori: string) => produkter.find((p) => p.kategori === kategori)!;
  // Skyltvaran byter kategori från märke till märke, så att bredden syns.
  const SKYLT = ["Jackor", "Skor", "Väskor", "Skor", "Jackor"];
  const tagna = new Set<Produkt>();
  const skylta = (steg: number): Skylt[] =>
    marken.slice(0, 8).map((m, i) => {
      const egna = produkter.filter((p) => p.marke === m.namn && !tagna.has(p) && !shop.ejSkyltbild.includes(p.slug));
      const p = (steg === 1 && egna.find((q) => q.slug === shop.rutbild[m.namn])) || (egna.find((q) => q.kategori === SKYLT[(i + steg) % SKYLT.length]) ?? egna[0] ?? forstaFran(m.namn));
      tagna.add(p);
      return { ...m, p };
    });
  const forstaFran = (marke: string) => produkter.find((p) => p.marke === marke)!;
  const hero = skylta(0);
  const rutor = skylta(1);
  const halva = produkter.filter((p) => rabatt(p) >= 50);
  // Högst två per märke, så att raden visar bredden.
  const blandat = halva.filter((p, i) => halva.slice(0, i).filter((q) => q.marke === p.marke).length < 2).slice(0, 12);
  return (
    <>
      <Hero skyltar={hero} />

      <section className="yta">
        <div className="rubrikrad"><h2>Halva butikspriset eller mindre</h2><Link href={lank({ halva: true })}>Se alla {halva.length} <Ikon namn="pil" /></Link></div>
        <div className="skena">{blandat.map((p) => <Kort key={p.slug} p={p} />)}</div>
      </section>

      <section className="yta">
        <h2>Handla efter märke</h2>
        <div className="markesrutor">
          {rutor.map((m) => (
            <Link key={m.namn} href={lank({ marke: [m.namn] })}>
              <h3>{m.namn}</h3>
              <span>{m.antal} varor</span>
              <Bild url={m.p.bilder[0]} bredd={420} />
            </Link>
          ))}
        </div>
        <AllaMarken antal={marken.length} />
      </section>

      <section className="yta">
        <h2>Vad letar du efter?</h2>
        <div className="kategorier">
          {kategorier.map((k) => (
            <Link key={k.namn} href={lank({ kategori: k.namn })}>
              <Bild url={forsta(k.namn).bilder[0]} bredd={300} />
              <span>{k.namn} <small>{k.antal}</small></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="yta">
        <div className="rubrikrad"><h2>Nyinkommet</h2><Link href="/sortiment">Se allt <Ikon namn="pil" /></Link></div>
        <div className="rutnat">{produkter.slice(0, 8).map((p) => <Kort key={p.slug} p={p} />)}</div>
      </section>
    </>
  );
}
