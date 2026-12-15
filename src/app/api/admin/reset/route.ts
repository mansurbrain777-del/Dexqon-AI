import { resetDb } from "@/server/db";
import { ok, requireUser } from "@/server/http";

/** POST — demo ma’lumotlarni boshlang‘ich holatga qaytarish */
export async function POST() {
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  await resetDb();
  return ok(true);
}
