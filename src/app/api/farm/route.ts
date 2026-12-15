import { farmSchema } from "@/lib/schemas";
import { audit, getDb, mutate } from "@/server/db";
import { ok, readJson, requireUser } from "@/server/http";

const DEFAULT = { name: "Mening dalam", crop: "tomato" as const, area: 1, planted: "2026-09-25", harvest: "2026-12-09", irrigation: "Tomchilatib", stage: 1, yieldT: 2.5, soil: 40, temp: 18 };

export async function GET() {
  const u = await requireUser("farmer");
  if ("res" in u) return u.res;
  return ok((await getDb()).farms[u.user.email] ?? DEFAULT);
}

export async function PUT(req: Request) {
  const u = await requireUser("farmer");
  if ("res" in u) return u.res;
  const r = await readJson(req, farmSchema);
  if ("res" in r) return r.res;
  await mutate((db) => { db.farms[u.user.email] = r.data; audit(db, u.user.email, "Dala pasporti yangilandi"); });
  return ok(r.data);
}
