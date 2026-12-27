"use client";
import { useSparat, vaxlaSparad } from "@/lib/lagring";
import Ikon from "./Ikon";

export default function Spara({ slug, namn }: { slug: string; namn: string }) {
  const pa = useSparat().includes(slug);
  return (
    <button className="spara" aria-pressed={pa} aria-label={`Spara ${namn}`} onClick={() => vaxlaSparad(slug)}>
      <Ikon namn="hjarta" />
    </button>
  );
}
