"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { alfabetiskt, filtrera, lank, lasVal, PRISER, rakna, type Produkt, type Val } from "@/lib/katalog";
import { bytAdress } from "@/lib/klient";
import { visaPanel } from "@/lib/lagring";
import Filter from "./Filter";
import Ikon from "./Ikon";
import Kort from "./Kort";
import Panel from "./Panel";

const STEG = 36;
/** Så att listan är lika lång när man går tillbaka från en produkt. */
let senast = { fraga: "", antal: STEG };

export default function Sortiment({ produkter }: { produkter: Produkt[] }) {
  const fraga = useSearchParams().toString();
  const val = lasVal(new URLSearchParams(fraga));
  // Antalet visade nollställs när filtret ändras.
  const [visa, setVisa] = useState(senast);
  const antal = visa.fraga === fraga ? visa.antal : STEG;

  const satt = (ny: Partial<Val>) => bytAdress(lank({ ...val, ...ny }));
  const traffar = filtrera(produkter, val);
  const kategorier = rakna(filtrera(produkter, val, "kategori"), "kategori").sort(alfabetiskt);

  const valda: [string, Partial<Val>][] = [
    ...(val.sok ? [[`”${val.sok}”`, { sok: "" }] as [string, Partial<Val>]] : []),
    ...val.marke.map((m): [string, Partial<Val>] => [m, { marke: val.marke.filter((x) => x !== m) }]),
    ...val.storlek.map((s): [string, Partial<Val>] => [`Storlek ${s}`, { storlek: val.storlek.filter((x) => x !== s) }]),
    ...(val.pris ? [[PRISER.find((p) => p.id === val.pris)?.namn ?? val.pris, { pris: "" }] as [string, Partial<Val>]] : []),
    ...(val.halva ? [["Halva priset", { halva: false }] as [string, Partial<Val>]] : []),
  ];
  const titel = (val.marke.length === 1 && val.marke[0]) || (val.sok && `”${val.sok}”`) || val.kategori || (val.halva && "Halva butikspriset eller mindre") || "Hela sortimentet";
  const filter = <Filter produkter={produkter} val={val} satt={satt} />;

  return (
    <section className="yta">
      <h1>{titel}</h1>
      <div className="chips rulla" role="group" aria-label="Kategori">
        <button aria-pressed={!val.kategori} onClick={() => satt({ kategori: "" })}>Alla</button>
        {kategorier.map((k) => (
          <button key={k.namn} aria-pressed={k.namn === val.kategori} onClick={() => satt({ kategori: k.namn === val.kategori ? "" : k.namn })}>{k.namn}</button>
        ))}
      </div>
      <div className="listrad">
        <button className="filterknapp" onClick={() => visaPanel("filter")}><Ikon namn="filter" />Filter{valda.length > 0 && ` (${valda.length})`}</button>
        <p aria-live="polite">{traffar.length} varor</p>
        <select aria-label="Sortera" value={val.ordning} onChange={(e) => satt({ ordning: e.target.value })}>
          <option value="">Nyast först</option>
          <option value="lagst">Lägsta pris</option>
          <option value="hogst">Högsta pris</option>
          <option value="rabatt">Störst prisskillnad</option>
        </select>
      </div>
      <div className="listning">
        <aside>{filter}</aside>
        <div>
          {valda.length > 0 && (
            <div className="chips valda">
              {valda.map(([namn, bort]) => <button key={namn} aria-label={`Ta bort ${namn}`} onClick={() => satt(bort)}>{namn}<Ikon namn="kryss" /></button>)}
              <button className="textknapp" onClick={() => bytAdress(lank({ kategori: val.kategori, ordning: val.ordning }))}>Rensa</button>
            </div>
          )}
          <div className="rutnat">{traffar.slice(0, antal).map((p) => <Kort key={p.slug} p={p} />)}</div>
          {!traffar.length && <p>Inget matchar just nu. Ta bort ett filter för att se fler varor.</p>}
          {traffar.length > antal && (
            <button className="knapp mitten" onClick={() => setVisa((senast = { fraga, antal: antal + STEG }))}>Visa fler ({traffar.length - antal} kvar)</button>
          )}
        </div>
      </div>
      <Panel namn="filter" titel="Filter">
        {filter}
        <button className="knapp filterklar" onClick={() => visaPanel(null)}>Visa {traffar.length} varor</button>
      </Panel>
    </section>
  );
}
