import Hem from "@/components/Hem";
import { hamtaProdukter } from "@/lib/shopify";

export const revalidate = 300;

export default async function Startsida() {
  return <Hem produkter={await hamtaProdukter()} />;
}
