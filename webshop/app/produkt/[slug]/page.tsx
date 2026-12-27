import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProduktVy from "@/components/ProduktVy";
import { shop } from "@/lib/shop";
import { hamtaProdukt, hamtaProdukter } from "@/lib/shopify";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await hamtaProdukt((await params).slug))?.namn };
}

export default async function ProduktSida({ params }: Props) {
  const { slug } = await params;
  const [p, alla] = await Promise.all([hamtaProdukt(slug), hamtaProdukter()]);
  if (!p) notFound();
  const fler = alla.filter((q) => q.marke === p.marke && q.slug !== slug).slice(0, 10);
  return <ProduktVy key={slug} p={p} fler={fler} saljare={shop.saljare.bolag} />;
}
