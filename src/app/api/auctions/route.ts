import { auctionSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { getSession } from "@/server/auth";
import { wholesaleIn } from "@/server/market";

/** GET — auksionlar; minimal (yashirin) narx faqat egasiga ko‘rinadi */
export async function GET() {
  const db = await getDb(), me = await getSession(), now = Date.now();
  await mutate((d) => d.auctions.forEach((a) => { if (a.status === "live" && a.end < now) a.status = "ended"; }));
  return ok(db.auctions.map((a) => ({ ...a, reserve: a.owner === me?.email || me?.role === "admin" ? a.reserve : undefined, reserveMet: (a.bids[0]?.amount ?? 0) >= a.reserve })));
}

export async function POST(req: Request) {
  const u = await requireUser("farmer");
  if ("res" in u) return u.res;
  const r = await readJson(req, auctionSchema);
  if ("res" in r) return r.res;
  if (r.data.reserve < r.data.start) return fail("Minimal narx boshlang‘ich narxdan kam bo‘lmasin");
  const a = await mutate((db) => {
    const ref = wholesaleIn(db.prices, r.data.product, r.data.region)?.v ?? r.data.start;
    const a = { id: `A-${Date.now().toString(36).toUpperCase().slice(-4)}`, product: r.data.product, kg: r.data.kg, region: r.data.region, grade: r.data.grade,
      owner: u.user.email, farmer: u.user.name, start: r.data.start, reserve: r.data.reserve, marketRef: ref, end: Date.now() + r.data.hours * 3600e3, bids: [], status: "live" as const };
    db.auctions.unshift(a);
    audit(db, u.user.email, "Auksion ochildi", a.id);
    return a;
  });
  return ok(a, 201);
}
