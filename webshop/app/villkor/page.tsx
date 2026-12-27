import type { Metadata } from "next";
import { shop } from "@/lib/shop";

export const metadata: Metadata = { title: "Köpvillkor" };

export default function Villkor() {
  const s = shop.saljare;
  return (
    <section className="yta text">
      <h1>Köpvillkor</h1>
      <h2>Säljare</h2>
      <p>{s.bolag}{s.orgnr && `, org.nr ${s.orgnr}`}, {s.adress}, {s.epost}</p>
      <h2>Pris och leverans</h2>
      <p>Alla priser är i svenska kronor inklusive moms. Frakten visas i kassan innan du betalar. Vi levererar inom Sverige.</p>
      <h2>Ångerrätt</h2>
      <p>Du kan ångra köpet inom 14 dagar från att du har tagit emot varan. Meddela säljaren och skicka tillbaka varan inom 14 dagar därefter. Du betalar returfrakten. Vi betalar tillbaka varans pris och ordinarie frakt inom 14 dagar från ditt meddelande, men kan vänta tills varan är tillbaka eller du visat att den är skickad. Varan ska vara oanvänd när du skickar tillbaka den. Du kan använda Konsumentverkets ångerblankett.</p>
      <h2>Reklamation</h2>
      <p>Du har tre års reklamationsrätt för fel som fanns vid leveransen. Kontakta säljaren så snart du upptäcker felet. Är vi inte överens kan du vända dig till Allmänna reklamationsnämnden, arn.se.</p>
    </section>
  );
}
