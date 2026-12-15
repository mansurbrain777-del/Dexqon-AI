import { sellSchema } from "@/lib/schemas";
import { sellOptions } from "@/lib/engine/sell";
import { getDb } from "@/server/db";
import { ok, readJson } from "@/server/http";

/** POST /api/sell — barcha sotish variantlari (kalkulyator uchun) */
export async function POST(req: Request) {
  const r = await readJson(req, sellSchema);
  if ("res" in r) return r.res;
  const db = await getDb();
  return ok(sellOptions(db.prices, r.data));
}
