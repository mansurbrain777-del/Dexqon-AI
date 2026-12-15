import { stallUpdateSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/stalls/:id — ochiq (QR skanerlanganda) */
export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const s = (await getDb()).stalls.find((x) => x.id === id);
  return s ? ok(s) : fail("Rasta topilmadi", 404);
}

/** PATCH /api/stalls/:id — narxlarni yangilash (egasi yoki admin; demo rastalarni dehqon ham yangilay oladi) */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser("farmer", "admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, stallUpdateSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const s = db.stalls.find((x) => x.id === id);
    if (!s) return "404";
    if (u.user.role !== "admin" && s.owner && s.owner !== u.user.email) return "403";
    s.items = r.data.items;
    s.updated = new Date().toISOString();
    audit(db, u.user.email, "Rasta narxlari yangilandi", id);
    return s;
  });
  return res === "404" ? fail("Rasta topilmadi", 404) : res === "403" ? fail("Bu rasta sizga tegishli emas", 403) : ok(res);
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser("farmer", "admin");
  if ("res" in u) return u.res;
  const res = await mutate((db) => {
    const i = db.stalls.findIndex((x) => x.id === id);
    if (i < 0) return "404";
    if (u.user.role !== "admin" && db.stalls[i].owner !== u.user.email) return "403";
    db.stalls.splice(i, 1);
    audit(db, u.user.email, "Rasta o‘chirildi", id);
    return "ok";
  });
  return res === "ok" ? ok({ id }) : fail(res === "404" ? "Rasta topilmadi" : "Ruxsat yo‘q", res === "404" ? 404 : 403);
}
