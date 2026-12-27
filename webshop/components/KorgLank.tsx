"use client";
import Link from "next/link";
import { useVarukorg } from "@/lib/varukorg";

export default function KorgLank() {
  const antal = useVarukorg().reduce((s, r) => s + r.antal, 0);
  return <Link href="/varukorg">Varukorg{antal > 0 && ` (${antal})`}</Link>;
}
