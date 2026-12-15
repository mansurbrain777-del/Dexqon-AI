import { sellSchema } from "@/lib/schemas";
import { matchBuyers } from "@/lib/engine/match";
import { getDb } from "@/server/db";
import { ok, readJson } from "@/server/http";

/** POST /api/match — mos xaridorlar, bitta xaridor vs bo‘lib sotish */
export async function POST(req: Request) {
  const r = await readJson(req, sellSchema);
  if ("res" in r) return r.res;
  const db = await getDb();
  return ok({ ...matchBuyers(r.data, db.aiCfg), weights: db.aiCfg });
}
