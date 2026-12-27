import type { Metadata } from "next";
import { Hanken_Grotesk, Tenor_Sans } from "next/font/google";
import Fot from "@/components/Fot";
import Huvud from "@/components/Huvud";
import { framhav, rakna } from "@/lib/katalog";
import { shop } from "@/lib/shop";
import { hamtaProdukter } from "@/lib/shopify";
import "./globals.css";

const rubrik = Tenor_Sans({ subsets: ["latin"], weight: "400", variable: "--rubrik" });
const brod = Hanken_Grotesk({ subsets: ["latin"], variable: "--brod" });

export const metadata: Metadata = {
  title: { default: `${shop.namn} – lyxmärken i lager`, template: `%s | ${shop.namn}` },
  description: "Kläder, skor och väskor från Amiri, Dior, Gucci, Louis Vuitton och många fler.",
  robots: shop.kassaOppen ? undefined : { index: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const produkter = await hamtaProdukter();
  const kategorier = rakna(produkter, "kategori").filter((k) => k.namn !== "Övrigt");
  return (
    <html lang="sv" className={`${rubrik.variable} ${brod.variable}`}>
      <body>
        {!shop.kassaOppen && <p className="notis">Förhandsvisning. Kassan är inte öppen än.</p>}
        <Huvud marken={framhav(rakna(produkter, "marke"), shop.framhavda)} kategorier={kategorier} kassaOppen={shop.kassaOppen} saljare={shop.saljare.bolag} />
        <main>{children}</main>
        <Fot kategorier={kategorier} />
      </body>
    </html>
  );
}
