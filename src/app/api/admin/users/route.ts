import { z } from "zod";
import { audit, mutate } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

/** PATCH {email, blocked} — foydalanuvchini bloklash / ochish; {complaint} — shikoyatni yopish */
export async function PATCH(req: Request) {
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, z.object({ email: z.string().optional(), blocked: z.boolean().optional(), complaint: z.string().optional() }));
  if ("res" in r) return r.res;
  if (r.data.email === u.user.email) return fail("O‘zingizni bloklay olmaysiz");
  await mutate((db) => {
    if (r.data.email !== undefined && r.data.blocked !== undefined) {
      const x = db.users.find((y) => y.email === r.data.email);
      if (x) { x.blocked = r.data.blocked; audit(db, u.user.email, r.data.blocked ? "Bloklandi" : "Blokdan chiqarildi", x.email); }
    }
    if (r.data.complaint) {
      const c = db.complaints.find((y) => y.id === r.data.complaint);
      if (c) { c.status = "resolved"; audit(db, u.user.email, "Shikoyat yopildi", c.id); }
    }
  });
  return ok(true);
}
