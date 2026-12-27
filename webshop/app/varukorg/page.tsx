import type { Metadata } from "next";
import Korg from "@/components/Korg";
import { shop } from "@/lib/shop";

export const metadata: Metadata = { title: "Varukorg" };

export default function Varukorg() {
  return (
    <section className="yta">
      <h1>Varukorg</h1>
      <Korg oppen={shop.kassaOppen} saljare={shop.saljare.bolag} />
    </section>
  );
}
