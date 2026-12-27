import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import Link from "next/link";
import KorgLank from "@/components/KorgLank";
import { shop } from "@/lib/shop";
import "./globals.css";

const typsnitt = Familjen_Grotesk({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: shop.namn, template: `%s | ${shop.namn}` },
  description: "Märkeskläder online.",
  robots: shop.kassaOppen ? undefined : { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const s = shop.saljare;
  return (
    <html lang="sv">
      <body className={typsnitt.className}>
        {!shop.kassaOppen && <p className="notis">Förhandsvisning. Kassan är inte öppen än.</p>}
        <header>
          <Link href="/" className="logo">{shop.namn}</Link>
          <nav><Link href="/sortiment">Sortiment</Link><KorgLank /></nav>
        </header>
        <main>{children}</main>
        <footer>
          <p className="logo">{shop.namn}</p>
          <p>Säljs och skickas av {s.bolag}{s.orgnr && `, org.nr ${s.orgnr}`}, {s.adress}</p>
          <p><Link href="/villkor">Köpvillkor</Link> · <a href={`mailto:${s.epost}`}>{s.epost}</a></p>
        </footer>
      </body>
    </html>
  );
}
