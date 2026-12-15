import { productIds, type ProductId } from "@/data/products";
import { forecastModel } from "@/lib/engine/forecast";
import { getDb, priceHistory } from "@/server/db";
import { fail, ok } from "@/server/http";

/** GET /api/forecast?product=tomato&h=30&history=90 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const product = (q.get("product") ?? "tomato") as ProductId;
  if (!productIds.includes(product)) return fail("Noma’lum mahsulot");
  const h = Math.max(1, Math.min(365, Number(q.get("h") ?? 30)));
  const keep = Math.max(14, Math.min(730, Number(q.get("history") ?? 120)));
  const db = await getDb();
  const f = forecastModel(priceHistory(product), h, db.aiCfg);
  if (!f.ok) return ok(f);
  // Tarixni kesib yuboramiz — grafik uchun yetarli
  return ok({ ...f, hist: f.hist.slice(-keep) });
}
