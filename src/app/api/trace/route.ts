import { batchSchema } from "@/lib/schemas";
import { audit, chainEvent, getDb, mutate, verifyChain } from "@/server/db";
import { ok, readJson, requireUser } from "@/server/http";

export async function GET() {
  const db = await getDb();
  return ok(db.batches.map((b) => ({ ...b, broken: verifyChain(b.events) })));
}

/** POST — yangi partiya: birinchi hodisa «Hosil yig‘ildi» bilan xesh-zanjir boshlanadi */
export async function POST(req: Request) {
  const u = await requireUser("farmer");
  if ("res" in u) return u.res;
  const r = await readJson(req, batchSchema);
  if ("res" in r) return r.res;
  const b = await mutate((db) => {
    const id = `DN-${new Date().getFullYear()}-${String(1000 + db.batches.length).slice(-4)}`;
    const first = chainEvent("0".repeat(64), { t: new Date().toISOString(), step: "Hosil yig‘ildi", who: u.user.name, place: r.data.region, note: `${r.data.kg} kg` });
    const b = { id, product: r.data.product, kg: r.data.kg, farmer: u.user.name, region: r.data.region, harvest: r.data.harvest, events: [first] };
    db.batches.unshift(b);
    audit(db, u.user.email, "Partiya yaratildi", id);
    return b;
  });
  return ok({ ...b, broken: -1 }, 201);
}
