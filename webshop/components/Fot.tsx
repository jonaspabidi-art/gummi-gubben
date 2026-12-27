import Link from "next/link";
import { alfabetiskt, lank, type Antal } from "@/lib/katalog";
import { shop } from "@/lib/shop";
import { Logga } from "./Logga";

export default function Fot({ kategorier }: { kategorier: Antal[] }) {
  const s = shop.saljare;
  return (
    <footer>
      <div><Logga /></div>
      <ul>{[...kategorier].sort(alfabetiskt).map((k) => <li key={k.namn}><Link href={lank({ kategori: k.namn })}>{k.namn}</Link></li>)}</ul>
      <div>
        <p>Varorna säljs och skickas av {s.bolag}{s.orgnr && `, org.nr ${s.orgnr}`}, {s.adress}.</p>
        <p><a href={`mailto:${s.epost}`}>{s.epost}</a></p>
        <p><Link href="/villkor">Köpvillkor och ångerrätt</Link></p>
      </div>
    </footer>
  );
}
