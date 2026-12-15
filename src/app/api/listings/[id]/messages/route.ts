import { messageSchema } from "@/lib/schemas";
import { getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { fmt } from "@/lib/format";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  return ok((await getDb()).messages.filter((m) => m.listing === id));
}

/** POST — chat xabari yoki narx taklifi (savdolashuv); egasiga bildirishnoma ketadi */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, messageSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const l = db.listings.find((x) => x.id === id);
    if (!l) return null;
    const m = { id: Math.random().toString(36).slice(2, 9), listing: id, from: u.user.email, fromName: u.user.name, text: r.data.text, offer: r.data.offer, t: new Date().toISOString() };
    db.messages.push(m);
    if (l.owner && l.owner !== u.user.email)
      db.notices.unshift({ id: m.id, t: m.t, kind: "offer", title: r.data.offer ? `Narx taklifi: ${fmt(r.data.offer)} so‘m/kg` : "Yangi xabar", body: `${u.user.name}: ${r.data.text}`, href: "/marketplace", read: false, user: l.owner });
    return m;
  });
  return res ? ok(res, 201) : fail("E’lon topilmadi", 404);
}
