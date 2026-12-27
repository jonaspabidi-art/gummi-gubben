"use client";
import { visaPanel } from "@/lib/lagring";

export default function AllaMarken({ antal }: { antal: number }) {
  return <button className="knapp mitten" onClick={() => visaPanel("marken")}>Alla {antal} märken A–Ö</button>;
}
