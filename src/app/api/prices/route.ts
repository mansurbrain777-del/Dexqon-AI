import { sources } from "@/data/market";
import { productIds } from "@/data/products";
import { priceSchema } from "@/lib/schemas";
import { demoNow, isStale } from "@/lib/format";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

/** GET /api/prices?product=tomato&region=TK&type=wholesale&live=1 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const product = q.get("product"), region = q.get("region"), type = q.get("type"), live = q.get("live") === "1";
  if (product && !productIds.includes(product as never)) return fail("Noma’lum mahsulot");
  const db = await getDb();
  const rows = db.prices
    .filter((p) => (!product || p.product === product) && (!region || p.region === region) && (!type || p.type === type))
    .map((p) => ({ ...p, stale: isStale(p.updated), method: sources.find((s) => s.id === p.source)?.method ?? (p.origin === "admin" ? "Admin kiritgan" : "—") }))
    .filter((p) => !live || (p.verified && !p.stale));
  return ok(rows);
}

/** POST /api/prices — admin yangi tasdiqlangan narx kiritadi */
export async function POST(req: Request) {
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, priceSchema);
  if ("res" in r) return r.res;
  const row = await mutate((db) => {
    const d = r.data, id = `${d.product}-adm-${Date.now().toString(36)}`;
    const prev = db.prices.find((p) => p.product === d.product && p.place === d.place)?.price ?? d.price;
    const row = { id, product: d.product, source: "admin", price: d.price, prev, unit: "kg" as const, grade: d.grade, region: d.region, place: d.place, type: d.type,
      updated: new Date(demoNow()).toISOString(), reliability: 95, verified: true, available: "Mavjud" as const, origin: "admin" as const };
    db.prices.unshift(row);
    audit(db, u.user.email, "Narx qo‘shildi", `${d.product} · ${d.place} · ${d.price}`);
    return row;
  });
  return ok(row, 201);
}
