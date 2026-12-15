import { registerSchema } from "@/lib/schemas";
import { DEMO_DATE } from "@/data/market";
import { audit, hashPassword, mutate } from "@/server/db";
import { setSession } from "@/server/auth";
import { clientIp, fail, limited, ok, readJson } from "@/server/http";

export async function POST(req: Request) {
  if (limited(`reg:${clientIp(req)}`, 5)) return fail("Juda ko‘p so‘rov", 429);
  const r = await readJson(req, registerSchema);
  if ("res" in r) return r.res;
  const { email, name, role, region, password } = r.data;
  const created = await mutate((db) => {
    if (db.users.some((u) => u.email === email)) return false;
    db.users.push({ email, name, role, region, ...hashPassword(password), blocked: false, created: new Date(Math.max(Date.now(), DEMO_DATE.getTime())).toISOString() });
    audit(db, email, "Ro‘yxatdan o‘tdi", role);
    return true;
  });
  if (!created) return fail("Bu email allaqachon ro‘yxatdan o‘tgan", 409);
  const s = { email, name, role, region };
  await setSession(s);
  return ok(s, 201);
}
