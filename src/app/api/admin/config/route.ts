import { aiCfgSchema } from "@/lib/schemas";
import { audit, mutate } from "@/server/db";
import { ok, readJson, requireUser } from "@/server/http";

/** PUT — AI og‘irliklari va prognoz chegaralari */
export async function PUT(req: Request) {
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, aiCfgSchema);
  if ("res" in r) return r.res;
  await mutate((db) => { db.aiCfg = r.data; audit(db, u.user.email, "AI sozlamalari", JSON.stringify(r.data)); });
  return ok(r.data);
}
