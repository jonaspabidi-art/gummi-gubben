import { createHash, timingSafeEqual } from "node:crypto";
import { period, type Underlag } from "@/lib/rapport";
import { shop } from "@/lib/shop";

const fel = (text: string, status: number) => Response.json({ fel: text }, { status });
const hash = (s: string) => createHash("sha256").update(s).digest();

type Belopp = { shopMoney: { amount: string } };
type Order = {
  test: boolean;
  cancelledAt: string | null;
  customAttributes: { key: string; value: string }[];
  totalReceivedSet: Belopp;
  totalRefundedSet: Belopp;
  currentTotalTaxSet: Belopp;
};

const FRAGA = `query($q:String!,$efter:String){orders(first:100,after:$efter,query:$q){pageInfo{hasNextPage endCursor} nodes{
  test cancelledAt customAttributes{key value}
  totalReceivedSet{shopMoney{amount}} totalRefundedSet{shopMoney{amount}} currentTotalTaxSet{shopMoney{amount}}}}}`;

const ore = (b: Belopp) => Math.round(Number(b.shopMoney.amount) * 100);

export async function POST(request: Request) {
  const { SHOPIFY_ADMIN_TOKEN: token, RAPPORT_LOSENORD: losenord } = process.env;
  if (!token || !losenord) return fel("Rapporten är inte kopplad till Haiendos Shopify än.", 503);
  const form = await request.formData().catch(() => null);
  if (!form || !timingSafeEqual(hash(String(form.get("losenord"))), hash(losenord))) return fel("Fel lösenord.", 401);
  const p = period(String(form.get("manad")));
  if (!p) return fel("Välj en månad.", 400);

  const u: Underlag = { salj: 0, ater: 0, moms: 0, antal: 0 };
  try {
    let efter: string | null = null;
    do {
      const svar = await fetch(`https://${shop.shopify.doman}/admin/api/${shop.shopify.version}/graphql.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
        body: JSON.stringify({ query: FRAGA, variables: { q: `created_at:>='${p[0]}' created_at:<'${p[1]}'`, efter } }),
        cache: "no-store",
      });
      const json = await svar.json();
      if (!svar.ok || json.errors) throw new Error(JSON.stringify(json.errors));
      const { nodes, pageInfo } = json.data.orders as { nodes: Order[]; pageInfo: { hasNextPage: boolean; endCursor: string } };
      for (const o of nodes) {
        const franOss = o.customAttributes.some((a) => a.key === "Kanal" && a.value === shop.kanal);
        if (!franOss || o.test || o.cancelledAt || !ore(o.totalReceivedSet)) continue;
        u.salj += ore(o.totalReceivedSet);
        u.ater += ore(o.totalRefundedSet);
        u.moms += ore(o.currentTotalTaxSet);
        u.antal++;
      }
      efter = pageInfo.hasNextPage ? pageInfo.endCursor : null;
    } while (efter);
    return Response.json(u);
  } catch (e) {
    console.error("Rapport", e);
    return fel("Kunde inte hämta köpen från Shopify.", 502);
  }
}
