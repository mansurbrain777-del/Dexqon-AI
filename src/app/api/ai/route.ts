import { aiSchema } from "@/lib/schemas";
import { parseQuery } from "@/lib/engine/parse";
import { sellOptions } from "@/lib/engine/sell";
import { forecastModel } from "@/lib/engine/forecast";
import { fmt, rname } from "@/lib/format";
import { pname } from "@/data/products";
import { getDb, priceHistory } from "@/server/db";
import { clientIp, fail, limited, ok, readJson } from "@/server/http";

const MISSING: Record<string, string> = { product: "mahsulot nomi", kg: "miqdori (kg yoki tonna)", region: "qaysi hududdasiz" };

/** POST /api/ai — erkin savol yoki aniq parametrlar → eng foydali sotish varianti */
export async function POST(req: Request) {
  if (limited(`ai:${clientIp(req)}`, 30)) return fail("Juda ko‘p so‘rov", 429);
  const r = await readJson(req, aiSchema);
  if ("res" in r) return r.res;
  const parsed = r.data.text ? parseQuery(r.data.text) : { product: null, region: null, kg: null, grade: null };
  const q = { product: r.data.product ?? parsed.product, kg: r.data.kg ?? parsed.kg, region: r.data.region ?? parsed.region, grade: r.data.grade ?? parsed.grade ?? "B" };
  const miss = (["product", "kg", "region"] as const).filter((k) => !q[k]);
  if (miss.length) return ok({ ok: false, q, text: `Hisoblash uchun yetarli ma’lumot yo‘q. Iltimos, quyidagini ham yozing: ${miss.map((k) => MISSING[k]).join(", ")}.` });

  const db = await getDb();
  const opts = sellOptions(db.prices, { product: q.product!, kg: q.kg!, region: q.region!, grade: q.grade, cost: r.data.cost ?? 0 });
  if (!opts.length) return ok({ ok: false, q, text: "Bu mahsulot uchun tasdiqlangan va eskirmagan narx topilmadi. Narx o‘ylab topilmaydi — admin yangi narx kiritishi kerak." });

  const best = opts[0], fc = forecastModel(priceHistory(q.product!), 14, db.aiCfg);
  const diff = best.netPerKg - (opts[1]?.netPerKg ?? best.netPerKg);
  const notes: string[] = [
    `«${best.name}» keyingi variantdan 1 kg uchun ${fmt(diff)} so‘m ko‘proq sof foyda beradi. Transport ${fmt(best.costs.transport)} so‘m, yo‘ldagi yo‘qotish ${best.lossPct.toFixed(1)}%, to‘lov ${best.payDays ? best.payDays + " kun" : "darhol"}.`,
  ];
  if (best.partial) notes.push(`Xaridor ${fmt(best.buyerKg)} kg oladi; qolgan ${fmt(best.restKg)} kg «${best.restVia}» orqali sotiladi deb hisoblandi.`);
  if (fc.ok) {
    const pct = (fc.end.v / fc.now - 1) * 100;
    notes.push(`14 kunlik prognoz: ulgurji narx ${Math.abs(pct).toFixed(1)}% ${pct >= 0 ? "oshishi" : "pasayishi"} kutilmoqda.${pct > 4 ? " Mahsulot saqlanadigan bo‘lsa, kutish foydali bo‘lishi mumkin." : ""}`);
  }
  return ok({
    ok: true,
    q,
    title: `${pname(q.product!)} · ${fmt(q.kg)} kg · ${rname(q.region!)}`,
    best, alts: opts.slice(1, 4), count: opts.length, notes,
  });
}
