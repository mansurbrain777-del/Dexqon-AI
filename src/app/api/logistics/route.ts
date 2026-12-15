import { logisticsSchema } from "@/lib/schemas";
import { vehicleOptions } from "@/lib/engine/transport";
import { roadKm } from "@/lib/geo";
import { rng } from "@/lib/rng";
import { ok, readJson } from "@/server/http";

/** POST /api/logistics — transport tanlash, yuklarni birlashtirish (pool) */
export async function POST(req: Request) {
  const r = await readJson(req, logisticsSchema);
  if ("res" in r) return r.res;
  const { product, kg, from, to } = r.data;
  const km = roadKm(from, to);
  const { opts, rec, needCold } = vehicleOptions(kg, km, product);
  // Shu yo‘nalishda yuk jo‘natayotgan fermerlar (demo)
  const rnd = rng(from.charCodeAt(0) * 31 + to.charCodeAt(1));
  const names = ["Bekzod Toshev", "Gulnora Aliyeva", "Jasur Ergashev", "Madina Qodirova"];
  const pool = names.slice(0, 2 + Math.floor(rnd() * 3)).map((f) => ({ farmer: f, kg: Math.round((300 + rnd() * 2200) / 50) * 50 }));
  const total = kg + pool.reduce((s, x) => s + x.kg, 0);
  const pooled = vehicleOptions(total, km, product).rec;
  const myShare = Math.round((pooled.cost * kg) / total / 1000) * 1000;
  return ok({ km, hours: Math.round((km / 55) * 10) / 10, opts, rec, needCold, pool, pooled: { total, cost: pooled.cost, vehicle: pooled.vh.name, myShare, alone: rec.cost } });
}
