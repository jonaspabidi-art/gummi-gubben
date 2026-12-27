"use client";
import { useState, type FormEvent } from "react";
import { kr } from "@/lib/pris";
import { beraknaAndel, type Underlag } from "@/lib/rapport";

const tillOre = (s: string) => Math.round((Number(s.replace(/\s/g, "").replace(",", ".")) || 0) * 100);

export default function Rapport() {
  const [u, setU] = useState<Underlag | null>(null);
  const [fel, setFel] = useState("");
  const [kostnad, setKostnad] = useState("");
  const [procent, setProcent] = useState("");

  async function hamta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFel("");
    setU(null);
    try {
      const svar = await fetch("/api/rapport", { method: "POST", body: new FormData(e.currentTarget) });
      const data = await svar.json();
      if (svar.ok) setU(data);
      else setFel(data.fel);
    } catch {
      setFel("Rapporten kunde inte hämtas. Försök igen.");
    }
  }

  const r = u && beraknaAndel(u, tillOre(kostnad), tillOre(procent) / 100);
  return (
    <>
      <form className="formular" onSubmit={hamta}>
        <label>Månad<input type="month" name="manad" required /></label>
        <label>Lösenord<input type="password" name="losenord" required autoComplete="current-password" /></label>
        <button className="knapp">Hämta</button>
      </form>
      {fel && <p role="alert">{fel}</p>}
      {u && r && (
        <>
          <div className="formular">
            <label>Inköp, frakt, betalavgifter och annat exkl. moms (kr)<input inputMode="decimal" value={kostnad} onChange={(e) => setKostnad(e.target.value)} /></label>
            <label>Din andel av vinsten (%)<input inputMode="decimal" value={procent} onChange={(e) => setProcent(e.target.value)} /></label>
          </div>
          <dl className="summa">
            <dt>Försäljning, {u.antal} köp</dt><dd>{kr(u.salj)}</dd>
            <dt>Återbetalningar</dt><dd>−{kr(u.ater)}</dd>
            <dt>Moms</dt><dd>−{kr(u.moms)}</dd>
            <dt>Kostnader</dt><dd>−{kr(tillOre(kostnad))}</dd>
            <dt>Vinst</dt><dd>{kr(r.vinst)}</dd>
            <dt><strong>Att fakturera, exkl. moms</strong></dt><dd><strong>{kr(r.andel)}</strong></dd>
          </dl>
        </>
      )}
    </>
  );
}
