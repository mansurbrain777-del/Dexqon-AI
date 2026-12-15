import { productIds, type ProductId } from "@/data/products";
import { regions } from "@/data/regions";
import { buyers } from "@/data/market";
import { getDb, poi } from "@/server/db";
import { fail, ok } from "@/server/http";
import { wholesaleIn } from "@/server/market";

/** GET /api/map?product=tomato — hududlar bo‘yicha ulgurji narx, talab va nuqtalar */
export async function GET(req: Request) {
  const product = (new URL(req.url).searchParams.get("product") ?? "tomato") as ProductId;
  if (!productIds.includes(product)) return fail("Noma’lum mahsulot");
  const db = await getDb();
  const data = regions.map((r) => {
    const w = wholesaleIn(db.prices, product, r.code);
    const demand = buyers.filter((b) => b.region === r.code && b.demand[product]).reduce((s, b) => s + b.demand[product]![0], 0);
    return { code: r.code, price: w?.v ?? null, derived: w?.derived ?? true, demand, buyers: buyers.filter((b) => b.region === r.code && b.demand[product]).map((b) => ({ id: b.id, name: b.name, kg: b.demand[product]![0], price: b.demand[product]![1] })) };
  });
  return ok({ regions: data, poi });
}
