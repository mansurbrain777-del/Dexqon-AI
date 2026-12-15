import { z } from "zod";
import { getDb, mutate } from "@/server/db";
import { getSession } from "@/server/auth";
import { ok, readJson } from "@/server/http";
import { notifyTelegram } from "@/server/telegram";
import { isStale } from "@/lib/format";
import { pname } from "@/data/products";

const mine = (user?: string | null) => (n: { user?: string }) => !n.user || n.user === user;

export async function GET() {
  const me = await getSession(), db = await getDb();
  return ok({ items: db.notices.filter(mine(me?.email)).slice(0, 100), telegram: !!process.env.TELEGRAM_BOT_TOKEN });
}

/** PATCH {all:true} | {id} — o‘qilgan deb belgilash; {scan:true, threshold} — narx o‘zgarishlarini tekshirish */
export async function PATCH(req: Request) {
  const me = await getSession();
  const r = await readJson(req, z.object({ id: z.string().optional(), all: z.boolean().optional(), scan: z.boolean().optional(), threshold: z.number().min(1).max(50).optional(), test: z.boolean().optional() }));
  if ("res" in r) return r.res;
  const created = await mutate((db) => {
    let n = 0;
    if (r.data.all) db.notices.filter(mine(me?.email)).forEach((x) => (x.read = true));
    if (r.data.id) { const x = db.notices.find((y) => y.id === r.data.id); if (x) x.read = true; }
    if (r.data.test) { db.notices.unshift({ id: `t${Date.now()}`, t: new Date().toISOString(), kind: "test", title: "Sinov bildirishnomasi", body: "Kanallar to‘g‘ri sozlangan.", read: false, user: me?.email }); n++; }
    if (r.data.scan) {
      const th = r.data.threshold ?? 5;
      for (const p of db.prices.filter((x) => x.verified && !isStale(x.updated) && x.prev)) {
        const pct = (p.price / p.prev - 1) * 100;
        if (Math.abs(pct) >= th) {
          db.notices.unshift({ id: `s${p.id}${Date.now()}`, t: new Date().toISOString(), kind: pct > 0 ? "priceUp" : "priceDown", title: `${pname(p.product)}: ${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`, body: `${p.place}: ${p.prev} → ${p.price} so‘m/kg`, href: "/narxlar", read: false, user: me?.email });
          n++;
        }
      }
    }
    db.notices = db.notices.slice(0, 300);
    return n;
  });
  if (r.data.test) void notifyTelegram("Dehqon Narxi AI: sinov bildirishnomasi");
  return ok({ created });
}
