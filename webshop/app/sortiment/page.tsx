import type { Metadata } from "next";
import Link from "next/link";
import Kort from "@/components/Kort";
import { hamtaProdukter } from "@/lib/shopify";

export const metadata: Metadata = { title: "Sortiment" };
const PER_SIDA = 36;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Sortiment({ searchParams }: Props) {
  const sp = await searchParams;
  const las = (k: string) => (typeof sp[k] === "string" ? sp[k] : "");
  const val = { kategori: las("kategori"), marke: las("marke"), sok: las("sok"), ordning: las("ordning") };
  const alla = await hamtaProdukter();
  const namn = (k: "kategori" | "marke") => [...new Set(alla.map((p) => p[k]))].sort((a, b) => a.localeCompare(b, "sv"));

  const ord = val.sok.toLowerCase().split(/\s+/).filter(Boolean);
  const pris = (p: (typeof alla)[number]) => Math.min(...p.varianter.map((v) => v.ore));
  const traffar = alla.filter(
    (p) =>
      (!val.kategori || p.kategori === val.kategori) &&
      (!val.marke || p.marke === val.marke) &&
      ord.every((o) => `${p.namn} ${p.kategori}`.toLowerCase().includes(o)),
  );
  if (val.ordning === "lagst") traffar.sort((a, b) => pris(a) - pris(b));
  if (val.ordning === "hogst") traffar.sort((a, b) => pris(b) - pris(a));

  const sidor = Math.max(1, Math.ceil(traffar.length / PER_SIDA));
  const sida = Math.min(sidor, Math.max(1, Number.parseInt(las("sida")) || 1));
  const lank = (andring: Record<string, string>) => {
    const q = new URLSearchParams(Object.entries({ ...val, ...andring }).filter(([, v]) => v));
    return `/sortiment?${q}`;
  };

  return (
    <section className="yta">
      <h1>{val.marke || val.kategori || "Sortiment"}</h1>
      <nav className="flikar" aria-label="Kategorier">
        <Link href={lank({ kategori: "" })} aria-current={!val.kategori || undefined}>Alla</Link>
        {namn("kategori").map((k) => (
          <Link key={k} href={lank({ kategori: k })} aria-current={k === val.kategori || undefined}>{k}</Link>
        ))}
      </nav>
      <form className="formular" key={JSON.stringify(val)}>
        {val.kategori && <input type="hidden" name="kategori" value={val.kategori} />}
        <label>Sök<input type="search" name="sok" defaultValue={val.sok} /></label>
        <label>Märke
          <select name="marke" defaultValue={val.marke}>
            <option value="">Alla märken</option>
            {namn("marke").map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Sortera
          <select name="ordning" defaultValue={val.ordning}>
            <option value="">Nyast</option><option value="lagst">Lägsta pris</option><option value="hogst">Högsta pris</option>
          </select>
        </label>
        <button className="knapp">Visa</button>
      </form>
      <p>{traffar.length} varor</p>
      <div className="rutnat">{traffar.slice((sida - 1) * PER_SIDA, sida * PER_SIDA).map((p) => <Kort key={p.slug} p={p} />)}</div>
      {sidor > 1 && (
        <nav className="sidor" aria-label="Sidor">
          {sida > 1 && <Link href={lank({ sida: String(sida - 1) })}>Föregående</Link>}
          <span>Sida {sida} av {sidor}</span>
          {sida < sidor && <Link href={lank({ sida: String(sida + 1) })}>Nästa</Link>}
        </nav>
      )}
    </section>
  );
}
