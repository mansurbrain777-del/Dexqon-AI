import { wasteSchema } from "@/lib/schemas";
import { wastePlan } from "@/lib/engine/waste";
import { audit, getDb, mutate } from "@/server/db";
import { ok, readJson, requireUser } from "@/server/http";
import { wholesaleIn } from "@/server/market";

export async function GET() {
  const db = await getDb();
  return ok(db.waste.map((it) => ({ it, plan: wastePlan(it, wholesaleIn(db.prices, it.product, it.region)?.v ?? null) })).sort((a, b) => a.it.daysLeft - b.it.daysLeft));
}

export async function POST(req: Request) {
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, wasteSchema);
  if ("res" in r) return r.res;
  const it = await mutate((db) => {
    const it = { id: `W${Date.now().toString(36)}`, ...r.data, checked: false };
    db.waste.unshift(it);
    audit(db, u.user.email, "Isrof ro‘yxatiga qo‘shildi", it.id);
    return it;
  });
  return ok(it, 201);
}
