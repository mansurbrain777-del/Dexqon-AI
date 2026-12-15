import { bidSchema } from "@/lib/schemas";
import { validateBid } from "@/lib/engine/auction";
import { audit, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { fmt } from "@/lib/format";

type Ctx = { params: Promise<{ id: string }> };

/** POST — taklif berish: barcha himoya qoidalari serverda tekshiriladi */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser("buyer", "b2b");
  if ("res" in u) return u.res;
  const r = await readJson(req, bidSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const a = db.auctions.find((x) => x.id === id);
    if (!a) return "Auksion topilmadi";
    const now = Date.now();
    const err = validateBid(a, { bidder: u.user.email, amount: r.data.amount, verified: true }, now, db.limits.bidsPerMin);
    if (err) {
      if (err.includes("shubhali")) audit(db, u.user.email, "Shubhali taklif (moderatsiya)", `${id}: ${r.data.amount}`);
      return err;
    }
    a.bids.unshift({ bidder: u.user.email, name: u.user.name, amount: r.data.amount, t: now });
    db.notices.unshift({ id: `${id}-${now}`, t: new Date().toISOString(), kind: "auction", title: `Auksion ${id}: yangi taklif`, body: `${u.user.name} ${fmt(r.data.amount)} so‘m/kg taklif qildi.`, href: "/auksion", read: false, user: a.owner });
    audit(db, u.user.email, "Taklif", `${id}: ${r.data.amount}`);
    return a;
  });
  return typeof res === "string" ? fail(res, 409) : ok(res);
}
