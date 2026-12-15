import { getDb } from "@/server/db";
import { ok, requireUser } from "@/server/http";
import { pname } from "@/data/products";

/** GET /api/analytics?months=6 — daromad, xarajat, vositachisiz savdodan tejash */
export async function GET(req: Request) {
  const u = await requireUser("farmer", "b2b", "logistics");
  if ("res" in u) return u.res;
  const months = Math.max(1, Math.min(12, Number(new URL(req.url).searchParams.get("months") ?? 6)));
  const db = await getDb();
  const own = db.orders.filter((o) => u.user.role === "admin" || o.farmer === u.user.email || o.buyerEmail === u.user.email);
  const last = own.reduce((m, o) => (o.date > m ? o.date : m), "0000");
  const end = new Date(last === "0000" ? Date.now() : last), from = new Date(end.getFullYear(), end.getMonth() - months + 1, 1).toISOString().slice(0, 10);
  const rows = own.filter((o) => o.date >= from && o.status !== "cancelled");
  const byMonth = new Map<string, { revenue: number; cost: number; transport: number; kg: number }>();
  for (let i = months - 1; i >= 0; i--) byMonth.set(new Date(end.getFullYear(), end.getMonth() - i, 15).toISOString().slice(0, 7), { revenue: 0, cost: 0, transport: 0, kg: 0 });
  const byProduct: Record<string, number> = {};
  let savings = 0;
  for (const o of rows) {
    const m = byMonth.get(o.date.slice(0, 7));
    if (m) { m.revenue += o.revenue; m.cost += o.cost; m.transport += o.transport; m.kg += o.kg; }
    byProduct[pname(o.product)] = (byProduct[pname(o.product)] ?? 0) + o.revenue;
    if (o.direct && o.wholesaleRef) savings += Math.max(0, (o.price - o.wholesaleRef) * o.kg);
  }
  const revenue = rows.reduce((s, o) => s + o.revenue, 0), cost = rows.reduce((s, o) => s + o.cost + o.transport, 0);
  return ok({
    months: [...byMonth].map(([month, v]) => ({ month, ...v, net: v.revenue - v.cost - v.transport })),
    byProduct: Object.entries(byProduct).sort((a, b) => b[1] - a[1]),
    totals: { revenue, cost, net: revenue - cost, kg: rows.reduce((s, o) => s + o.kg, 0), orders: rows.length, directShare: rows.length ? rows.filter((o) => o.direct).length / rows.length : 0, savings, wasteKg: rows.reduce((s, o) => s + o.waste, 0) },
    rows: rows.slice(0, 200),
  });
}
