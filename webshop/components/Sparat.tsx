"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Produkt } from "@/lib/katalog";
import { hamtaKatalog } from "@/lib/klient";
import { useSparat } from "@/lib/lagring";
import Kort from "./Kort";

export default function Sparat() {
  const slugs = useSparat();
  const [alla, setAlla] = useState<Produkt[] | null>(null);
  const [fel, setFel] = useState(false);
  useEffect(() => { hamtaKatalog().then(setAlla, () => setFel(true)); }, []);
  const kvar = slugs.flatMap((s) => alla?.find((p) => p.slug === s) ?? []);
  return (
    <section className="yta">
      <h1>Sparat</h1>
      {!slugs.length && <p>Tryck på hjärtat på en vara så hamnar den här. <Link href="/sortiment">Se sortimentet</Link></p>}
      {fel && <p role="alert">Dina sparade varor kunde inte hämtas. Ladda om sidan.</p>}
      <div className="rutnat">{kvar.map((p) => <Kort key={p.slug} p={p} />)}</div>
      {alla && kvar.length < slugs.length && <p>{slugs.length - kvar.length} sparade varor är slutsålda.</p>}
    </section>
  );
}
