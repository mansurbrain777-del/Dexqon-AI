import { loginSchema } from "@/lib/schemas";
import { audit, getDb, mutate, verifyPassword } from "@/server/db";
import { setSession } from "@/server/auth";
import { clientIp, fail, limited, ok, readJson } from "@/server/http";

export async function POST(req: Request) {
  if (limited(`login:${clientIp(req)}`, 10)) return fail("Juda ko‘p urinish. 1 daqiqadan so‘ng qayta urinib ko‘ring.", 429);
  const r = await readJson(req, loginSchema);
  if ("res" in r) return r.res;
  const db = await getDb();
  const u = db.users.find((x) => x.email === r.data.email);
  if (!u || !verifyPassword(r.data.password, u)) return fail("Email yoki parol noto‘g‘ri", 401);
  if (u.blocked) return fail("Hisob bloklangan. Administratorga murojaat qiling.", 403);
  const s = { email: u.email, name: u.name, role: u.role, region: u.region };
  await setSession(s);
  await mutate((d) => audit(d, u.email, "Tizimga kirdi"));
  return ok(s);
}
