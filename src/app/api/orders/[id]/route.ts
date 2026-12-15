import { orderStatusSchema } from "@/lib/schemas";
import { audit, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };
const FLOW = ["new", "confirmed", "shipped", "delivered", "done"];

/** PATCH — buyurtma holati (tasdiqlash → yo‘lda → yetkazildi → yakunlandi) */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, orderStatusSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const o = db.orders.find((x) => x.id === id);
    if (!o) return "Topilmadi";
    if (o.farmer !== u.user.email && o.buyerEmail !== u.user.email && u.user.role !== "admin" && u.user.role !== "logistics") return "Ruxsat yo‘q";
    if (r.data.status !== "cancelled" && FLOW.indexOf(r.data.status) < FLOW.indexOf(o.status)) return "Holatni orqaga qaytarib bo‘lmaydi";
    o.status = r.data.status;
    audit(db, u.user.email, "Buyurtma holati", `${id} → ${r.data.status}`);
    return o;
  });
  return typeof res === "string" ? fail(res, 409) : ok(res);
}
