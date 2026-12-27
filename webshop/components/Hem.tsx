import Link from "next/link";
import { alfabetiskt, lank, rabatt, rakna, type Produkt } from "@/lib/katalog";
import Bild from "./Bild";
import Ikon from "./Ikon";
import Kort from "./Kort";
import Slaget from "./Slaget";

export default function Hem({ produkter }: { produkter: Produkt[] }) {
  const marken = rakna(produkter, "marke").filter((m) => m.namn !== "Övriga");
  const kategorier = rakna(produkter, "kategori").filter((k) => k.namn !== "Övrigt");
  const forsta = (kategori: string) => produkter.find((p) => p.kategori === kategori)!;
  // Skyltvaran byter kategori från märke till märke, så att väljaren visar bredden.
  const SKYLT = ["Jackor", "Skor", "Väskor", "Tröjor", "Skor"];
  const skylt = (namn: string, i: number) => {
    const egna = produkter.filter((p) => p.marke === namn);
    return egna.find((p) => p.kategori === SKYLT[i % SKYLT.length]) ?? egna[0];
  };
  const halva = produkter.filter((p) => rabatt(p) >= 50);
  // Högst två per märke, så att raden visar bredden.
  const blandat = halva.filter((p, i) => halva.slice(0, i).filter((q) => q.marke === p.marke).length < 2).slice(0, 12);
  return (
    <>
      <Slaget totalt={produkter.length} skyltar={marken.slice(0, 10).map((m, i) => ({ ...m, p: skylt(m.namn, i) }))} />

      <section className="yta">
        <div className="rubrikrad"><h2>Halva butikspriset eller mindre</h2><Link href={lank({ halva: true })}>Se alla {halva.length} <Ikon namn="pil" /></Link></div>
        <div className="skena">{blandat.map((p) => <Kort key={p.slug} p={p} />)}</div>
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

      <section className="markesvagg">
        <h2>Alla märken</h2>
        <p>{[...marken].sort(alfabetiskt).map((m) => <Link key={m.namn} href={lank({ marke: [m.namn] })}>{m.namn}</Link>)}</p>
      </section>
    </>
  );
}
