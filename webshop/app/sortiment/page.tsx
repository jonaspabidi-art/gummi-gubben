import type { Metadata } from "next";
import Sortiment from "@/components/Sortiment";
import { hamtaProdukter } from "@/lib/shopify";

type Props = { searchParams: Promise<{ marke?: string | string[]; kategori?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { marke, kategori } = await searchParams;
  return { title: (typeof marke === "string" && marke) || kategori || "Sortiment" };
}

export default async function SortimentSida({ searchParams }: Props) {
  await searchParams; // sidan renderas per adress, så att filtret finns med från början
  return <Sortiment produkter={await hamtaProdukter()} />;
}
