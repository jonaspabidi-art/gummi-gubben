import { hamtaProdukter } from "@/lib/shopify";

export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  return Response.json(await hamtaProdukter());
}
