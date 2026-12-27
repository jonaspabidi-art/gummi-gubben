import { shop } from "@/lib/shop";
import { skapaKassa } from "@/lib/shopify";

const fel = (text: string, status: number) => Response.json({ fel: text }, { status });

export async function POST(request: Request) {
  if (!shop.kassaOppen) return fel("Kassan är inte öppen än.", 503);
  const rader = (await request.json().catch(() => null))?.rader;
  const giltig =
    Array.isArray(rader) && rader.length > 0 && rader.length <= 50 &&
    rader.every((r) => /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(r?.id) && Number.isInteger(r.antal) && r.antal >= 1 && r.antal <= 10);
  if (!giltig) return fel("Varukorgen är ogiltig.", 400);
  try {
    const url = await skapaKassa(rader);
    return url ? Response.json({ url }) : fel("Någon vara finns inte längre i det antal du valt. Kontrollera varukorgen.", 409);
  } catch (e) {
    console.error("Kassa", e);
    return fel("Kassan kunde inte öppnas. Försök igen.", 502);
  }
}
