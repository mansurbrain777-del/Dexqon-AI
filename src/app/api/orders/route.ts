import { orderSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { fmt } from "@/lib/format";
import { pname } from "@/data/products";
import { notifyTelegram } from "@/server/telegram";

/** GET — mening buyurtmalarim (xaridor sifatida yoki dehqon sifatida) */
export async function GET() {
  const u = await requireUser();
  if ("res" in u) return u.res;
  const db = await getDb();
  const rows = u.user.role === "admin" ? db.orders : db.orders.filter((o) => o.buyerEmail === u.user.email || o.farmer === u.user.email);
  return ok([...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 100));
}

/** POST — e’londan buyurtma: qoldiq kamayadi, dehqonga bildirishnoma */
export async function POST(req: Request) {
  const u = await requireUser("buyer", "b2b", "logistics", "farmer");
  if ("res" in u) return u.res;
  const r = await readJson(req, orderSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const l = db.listings.find((x) => x.id === r.data.listing && x.status === "active");
    if (!l) return "E’lon topilmadi yoki faol emas";
    if (l.owner === u.user.email) return "O‘z e’loningizga buyurtma bera olmaysiz";
    if (r.data.kg > l.left) return `Faqat ${fmt(l.left)} kg qolgan`;
    l.left -= r.data.kg;
    if (l.left === 0) l.status = "sold";
    const o = {
      id: `O${Date.now().toString(36).toUpperCase()}`, date: new Date().toISOString().slice(0, 10), product: l.product, kg: r.data.kg, price: l.price,
      revenue: r.data.kg * l.price, cost: 0, transport: 0, waste: 0, buyer: u.user.name, buyerEmail: u.user.email, farmer: l.owner ?? l.farmer,
      listing: l.id, region: l.region, direct: true, wholesaleRef: 0, status: "new" as const,
    };
    db.orders.unshift(o);
    db.notices.unshift({ id: o.id, t: new Date().toISOString(), kind: "order", title: `Yangi buyurtma ${o.id}`, body: `${u.user.name}: ${pname(l.product)} ${fmt(o.kg)} kg × ${fmt(o.price)} so‘m`, href: "/marketplace", read: false, user: l.owner });
    audit(db, u.user.email, "Buyurtma", `${o.id} ← ${l.id}`);
    return o;
  });
  if (typeof res === "string") return fail(res, 409);
  void notifyTelegram(`Yangi buyurtma ${res.id}: ${pname(res.product)} ${fmt(res.kg)} kg, ${fmt(res.revenue)} so‘m`);
  return ok(res, 201);
}
