import { complaintSchema } from "@/lib/schemas";
import { audit, mutate } from "@/server/db";
import { ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** POST — shikoyat; admin panelda moderatsiya qilinadi */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser();
  if ("res" in u) return u.res;
  const r = await readJson(req, complaintSchema);
  if ("res" in r) return r.res;
  const c = await mutate((db) => {
    const c = { id: `C${Date.now().toString(36)}`, listing: id, by: u.user.email, reason: r.data.reason, t: new Date().toISOString(), status: "open" as const };
    db.complaints.unshift(c);
    audit(db, u.user.email, "Shikoyat", `${id}: ${r.data.reason}`);
    return c;
  });
  return ok(c, 201);
}
