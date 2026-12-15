import { z } from "zod";
import { traceEventSchema } from "@/lib/schemas";
import { audit, chainEvent, getDb, mutate, verifyChain } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** GET — ochiq: QR-kodni skanerlagan xaridor partiya tarixini ko‘radi */
export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const b = (await getDb()).batches.find((x) => x.id === id);
  return b ? ok({ ...b, broken: verifyChain(b.events) }) : fail("Partiya topilmadi", 404);
}

/** POST — yangi hodisa zanjirga qo‘shiladi */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser("farmer", "logistics", "b2b");
  if ("res" in u) return u.res;
  const r = await readJson(req, traceEventSchema);
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const b = db.batches.find((x) => x.id === id);
    if (!b) return null;
    const prev = b.events[b.events.length - 1]?.hash ?? "0".repeat(64);
    b.events.push(chainEvent(prev, { t: new Date().toISOString(), step: r.data.step, who: u.user.name, place: r.data.place, note: r.data.note }));
    audit(db, u.user.email, "Kuzatuv hodisasi", `${id}: ${r.data.step}`);
    return { ...b, broken: verifyChain(b.events) };
  });
  return res ? ok(res, 201) : fail("Partiya topilmadi", 404);
}

/** PATCH — DEMO: hodisani «buzib» ko‘rsatish (zanjir buzilganini tekshirish uchun) */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const u = await requireUser("admin");
  if ("res" in u) return u.res;
  const r = await readJson(req, z.object({ index: z.number().int().min(0), note: z.string().max(200) }));
  if ("res" in r) return r.res;
  const res = await mutate((db) => {
    const b = db.batches.find((x) => x.id === id);
    if (!b || !b.events[r.data.index]) return null;
    b.events[r.data.index].note = r.data.note;
    audit(db, u.user.email, "DEMO: hodisa o‘zgartirildi", `${id}#${r.data.index}`);
    return { ...b, broken: verifyChain(b.events) };
  });
  return res ? ok(res) : fail("Topilmadi", 404);
}
