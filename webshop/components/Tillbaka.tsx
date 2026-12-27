"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Ikon from "./Ikon";

/** Besökta sidor i butiken. Avgör om "tillbaka" stannar här eller skulle lämna sajten. */
const stig: string[] = [];

/** Ska finnas en gång, i sidhuvudet. */
export function FoljStig() {
  const vag = usePathname();
  useEffect(() => {
    if (stig.at(-1) === vag) return;
    if (stig.at(-2) === vag) stig.pop();
    else stig.push(vag);
  }, [vag]);
  return null;
}

/** Går till föregående sida. Kom man direkt hit utifrån leder den till `annars`. */
export default function Tillbaka({ annars, klass, children }: { annars: string; klass: string; children?: ReactNode }) {
  const router = useRouter();
  return (
    <Link
      href={annars}
      className={klass}
      aria-label="Tillbaka"
      onClick={(e) => {
        if (stig.length < 2 || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        router.back();
      }}
    >
      <Ikon namn="pil" />{children}
    </Link>
  );
}
