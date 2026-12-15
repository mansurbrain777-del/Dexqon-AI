import { listingSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { getSession } from "@/server/auth";

/** GET /api/listings?product=&region=&grade=&q=&sort=price|new|rating&mine=1 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, db = await getDb(), me = await getSession();
  const text = (q.get("q") ?? "").toLowerCase();
  let rows = db.listings.filter((l) =>
    (q.get("mine") === "1" ? l.owner === me?.email : l.status === "active") &&
    (!q.get("product") || l.product === q.get("product")) && (!q.get("region") || l.region === q.get("region")) &&
    (!q.get("grade") || l.grade === q.get("grade")) && (!text || `${l.farmer} ${l.description ?? ""} ${l.cert}`.toLowerCase().includes(text)));
  const sort = q.get("sort");
  rows = [...rows].sort((a, b) => (sort === "price" ? a.price - b.price : sort === "rating" ? b.rating - a.rating : b.created.localeCompare(a.created)));
  return ok(rows);
}

/** POST /api/listings — dehqon e’lon joylaydi (kunlik limit bilan) */
export async function POST(req: Request) {
  const u = await requireUser("farmer");
  if ("res" in u) return u.res;
  const r = await readJson(req, listingSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const today = new Date().toISOString().slice(0, 10);
    const mine = db.listings.filter((l) => l.owner === u.user.email && l.created.slice(0, 10) === today).length;
    if (mine >= db.limits.listingsPerDay) return null;
    const l = { id: `L${Date.now().toString(36).toUpperCase()}`, ...r.data, left: r.data.kg, farmer: u.user.name, owner: u.user.email, rating: 4.5, status: "active" as const, created: new Date().toISOString() };
    db.listings.unshift(l);
    audit(db, u.user.email, "E’lon joylandi", l.id);
    return l;
  });
  if (!res) return fail("Kunlik e’lon limiti tugadi", 429);
  return ok(res, 201);
}
