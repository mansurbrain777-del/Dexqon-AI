import { stallSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";
import { getSession } from "@/server/auth";

/** GET /api/stalls?market=&mine=1 — rastalar ro‘yxati */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const user = await getSession();
  let list = (await getDb()).stalls;
  if (q.get("market")) list = list.filter((s) => s.market === q.get("market"));
  if (q.get("mine") === "1") list = user ? list.filter((s) => s.owner === user.email) : [];
  return ok(list);
}

/** POST /api/stalls — yangi rasta (dehqon/sotuvchi yoki admin) */
export async function POST(req: Request) {
  const u = await requireUser("farmer", "admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, stallSchema);
  if ("res" in r) return r.res;
  const id = `R-${r.data.region}-${r.data.row.toUpperCase()}${r.data.number}`;
  const res = await mutate((db) => {
    if (db.stalls.some((s) => s.id === id)) return null;
    const now = new Date().toISOString();
    const s = { ...r.data, row: r.data.row.toUpperCase(), id, owner: u.user.email, updated: now, created: now, scans: 0, demo: false };
    db.stalls.unshift(s);
    audit(db, u.user.email, "Rasta qo‘shildi", `${id} · ${s.market}`);
    return s;
  });
  return res ? ok(res, 201) : fail("Bu hududda shu qator va raqamli rasta allaqachon bor", 409);
}
