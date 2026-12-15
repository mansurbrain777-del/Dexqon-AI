import { getDb } from "@/server/db";
import { ok, requireUser } from "@/server/http";
import { isStale } from "@/lib/format";

export async function GET() {
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  const db = await getDb();
  return ok({
    counts: {
      users: db.users.length, blocked: db.users.filter((x) => x.blocked).length, listings: db.listings.filter((l) => l.status === "active").length,
      orders: db.orders.length, gmv: db.orders.reduce((s, o) => s + o.revenue, 0), stale: db.prices.filter((p) => isStale(p.updated)).length,
      unverified: db.prices.filter((p) => !p.verified).length, complaints: db.complaints.filter((c) => c.status === "open").length,
    },
    users: db.users.map(({ salt, hash, ...u }) => { void salt; void hash; return u; }),
    complaints: db.complaints, audit: db.audit.slice(0, 80), aiCfg: db.aiCfg, limits: db.limits,
  });
}
