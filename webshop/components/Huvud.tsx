"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lank, type Antal } from "@/lib/katalog";
import { useSparat, useVaska, visaPanel } from "@/lib/lagring";
import Ikon from "./Ikon";
import { Logga } from "./Logga";
import Marken from "./Marken";
import Panel from "./Panel";
import Sok from "./Sok";
import Vaska from "./Vaska";

type Props = { marken: Antal[]; kategorier: Antal[]; kassaOppen: boolean; saljare: string };

export default function Huvud({ marken, kategorier, kassaOppen, saljare }: Props) {
  const vag = usePathname();
  const antal = useVaska().reduce((s, r) => s + r.antal, 0);
  const sparade = useSparat().length;
  const bricka = (n: number) => n > 0 && <span className="bricka">{n}</span>;
  return (
    <>
      <header className="huvud">
        <Link href="/" className="hemlank"><Logga /></Link>
        <nav aria-label="Huvudmeny">
          <button onClick={() => visaPanel("marken")}>Märken</button>
          {kategorier.slice(0, 5).map((k) => <Link key={k.namn} href={lank({ kategori: k.namn })}>{k.namn}</Link>)}
          <Link href={lank({ halva: true })}>Halva priset</Link>
        </nav>
        <div className="verktyg">
          <button className="ikonknapp" aria-label="Sök" onClick={() => visaPanel("sok")}><Ikon namn="sok" /></button>
          <Link className="ikonknapp" aria-label={`Sparat, ${sparade} varor`} href="/sparat"><Ikon namn="hjarta" />{bricka(sparade)}</Link>
          <button className="ikonknapp" aria-label={`Väska, ${antal} varor`} onClick={() => visaPanel("vaska")}><Ikon namn="vaska" />{bricka(antal)}</button>
        </div>
      </header>

      <nav className="flikrad" aria-label="Snabbmeny">
        <Link href="/" aria-current={vag === "/" ? "page" : undefined}><Ikon namn="hem" />Hem</Link>
        <button onClick={() => visaPanel("marken")}><Ikon namn="marken" />Märken</button>
        <button onClick={() => visaPanel("sok")}><Ikon namn="sok" />Sök</button>
        <Link href="/sparat" aria-current={vag === "/sparat" ? "page" : undefined}><Ikon namn="hjarta" />Sparat{bricka(sparade)}</Link>
        <button onClick={() => visaPanel("vaska")}><Ikon namn="vaska" />Väska{bricka(antal)}</button>
      </nav>

      <Panel namn="marken" titel="Märken"><Marken marken={marken} /></Panel>
      <Panel namn="sok" titel="Sök"><Sok marken={marken} kategorier={kategorier} /></Panel>
      <Panel namn="vaska" titel="Din väska"><Vaska oppen={kassaOppen} saljare={saljare} /></Panel>
    </>
  );
}
