import { z } from "zod";
import { audit, getDb, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const l = (await getDb()).listings.find((x) => x.id === id);
  return l ? ok(l) : fail("E’lon topilmadi", 404);
}

const patch = z.object({ price: z.coerce.number().int().min(100).optional(), status: z.enum(["active", "hidden", "sold"]).optional() });

/** PATCH — egasi yoki admin narx / holatni o‘zgartiradi */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, patch);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const l = db.listings.find((x) => x.id === id);
    if (!l) return 404;
    if (l.owner !== u.user.email && u.user.role !== "admin") return 403;
    Object.assign(l, r.data);
    audit(db, u.user.email, "E’lon o‘zgartirildi", `${id} ${JSON.stringify(r.data)}`);
    return l;
  });
  return typeof res === "number" ? fail(res === 404 ? "Topilmadi" : "Ruxsat yo‘q", res) : ok(res);
}
