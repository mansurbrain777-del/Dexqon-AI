import { z } from "zod";
import { audit, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH {checked:true} — sifat tasdiqlandi; {done:true} — amal bajarildi (ro‘yxatdan chiqadi) */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, z.object({ checked: z.boolean().optional(), done: z.boolean().optional() }));
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const it = db.waste.find((x) => x.id === id);
    if (!it) return false;
    if (r.data.checked) it.checked = true;
    if (r.data.done) db.waste = db.waste.filter((x) => x.id !== id);
    audit(db, u.user.email, r.data.done ? "Isrof: amal bajarildi" : "Isrof: sifat tasdiqlandi", id);
    return true;
  });
  return res ? ok(true) : fail("Topilmadi", 404);
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  await mutate((db) => { db.waste = db.waste.filter((x) => x.id !== id); });
  return ok(true);
}
