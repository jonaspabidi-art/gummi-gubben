import type { Metadata } from "next";
import Rapport from "@/components/Rapport";

export const metadata: Metadata = { title: "Månadsrapport", robots: { index: false } };

export default function RapportSida() {
  return (
    <section className="yta">
      <h1>Månadsrapport</h1>
      <p>Hämtar köpen från den här butiken ur Haiendos Shopify och räknar ut vad du ska fakturera. En återbetalning räknas på månaden då köpet gjordes.</p>
      <Rapport />
    </section>
  );
}
