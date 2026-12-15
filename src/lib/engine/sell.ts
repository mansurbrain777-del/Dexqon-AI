import { productById, type ProductId } from "@/data/products";
import { buyers as allBuyers, DEMO_DATE, type Buyer, type Grade } from "@/data/market";
import type { PriceRow } from "@/data/seed";
import { roadKm } from "@/lib/geo";
import { isStale } from "@/lib/format";
import { transportCost, type Transport } from "./transport";

export const GRADE_K: Record<Grade, number> = { A: 1, B: 0.9, C: 0.72 };
export const acceptsGrade = (req: Grade, g: Grade) => req === "C" || (req === "B" && g !== "C") || (req === "A" && g === "A");

export type SellOption = {
  kind: "market" | "offer" | "buyer"; name: string; region: string; price: number; kg: number; sellKg: number; km: number; tr: Transport;
  lossPct: number; revenue: number; total: number; net: number; netPerKg: number; payDays: number; rating: number | null;
  costs: { transport: number; pack: number; commission: number; production: number; loss: number; remainder?: number };
  risk: "past" | "o‘rta" | "yuqori"; riskScore: number; days: number; source: { place: string; updated: string; reliability: number };
  buyerId?: string; partial?: boolean; buyerKg?: number; restKg?: number; restVia?: string;
};

type Input = { product: ProductId; kg: number; region: string; grade?: Grade; cost?: number; weatherRisk?: number };

function finalize(o: Omit<SellOption, "net" | "netPerKg" | "risk" | "riskScore" | "days">, weatherRisk: number): SellOption {
  const net = o.revenue - o.total;
  let risk = 0;
  risk += (o.payDays > 14 ? 20 : o.payDays > 0 ? 8 : 0) + (o.rating ? (5 - o.rating) * 10 : 6) + weatherRisk + (o.source.reliability < 80 ? 15 : 0);
  return { ...o, net, netPerKg: net / o.kg, risk: "past", riskScore: risk, days: Math.max(0.5, Math.round((o.tr.hours / 24 + (o.kind === "market" ? 0.5 : 0.3)) * 2) / 2) };
}

/** Sotish variantlari: tasdiqlangan, eskirmagan ulgurji narxlar + to‘g‘ridan-to‘g‘ri xaridorlar */
export function sellOptions(prices: PriceRow[], { product, kg, region, grade = "B", cost = 0, weatherRisk = 0 }: Input, buyerList: Buyer[] = allBuyers): SellOption[] {
  const p = productById(product)!;
  const out: SellOption[] = [];
  const live = prices.filter((x) => x.product === product && x.verified && !isStale(x.updated));
  for (const pr of live.filter((x) => x.type === "wholesale" || x.type === "offer")) {
    const km = roadKm(region, pr.region), tr = transportCost(kg, km, product);
    const transitDays = tr.hours / 24 + (pr.type === "wholesale" ? 0.5 : 0.2);
    const lossPct = Math.min(30, p.loss * transitDays * (p.cold && tr.vehicle.cold ? 0.4 : 1)), sellKg = kg * (1 - lossPct / 100);
    const price = Math.round(pr.price * GRADE_K[grade]), fee = pr.type === "wholesale" ? 0.03 : 0;
    const revenue = sellKg * price, pack = kg * 150, commission = revenue * fee, total = tr.cost + pack + commission + kg * cost;
    out.push(finalize({ kind: pr.type === "wholesale" ? "market" : "offer", name: pr.place, region: pr.region, price, kg, sellKg, km, tr, lossPct, revenue,
      costs: { transport: tr.cost, pack, commission, production: kg * cost, loss: ((kg * lossPct) / 100) * price }, total, payDays: 0, rating: null,
      source: { place: pr.place, updated: pr.updated, reliability: pr.reliability } }, weatherRisk));
  }
  for (const b of buyerList) {
    const d = b.demand[product];
    if (!d || !d[1] || !acceptsGrade(b.quality, grade)) continue;
    const q = Math.min(kg, d[0]), km = b.pickup ? 0 : roadKm(region, b.region);
    const tr: Transport = b.pickup ? { cost: 0, hours: 0, km: 0, vehicle: { name: "Xaridor o‘zi oladi", cold: false }, trips: 0, fuel: 0 } : transportCost(q, km, product);
    const lossPct = Math.min(30, p.loss * (tr.hours / 24 + 0.2)), sellKg = q * (1 - lossPct / 100);
    const price = Math.round(d[1] * (grade === "A" ? 1 : (GRADE_K[grade] / 0.9) * 0.97));
    const revenue = sellKg * price, pack = q * 150, total = tr.cost + pack + q * cost;
    out.push(finalize({ kind: "buyer", name: b.name, buyerId: b.id, region: b.region, price, kg: q, sellKg, km, tr, lossPct, revenue,
      costs: { transport: tr.cost, pack, commission: 0, production: q * cost, loss: ((q * lossPct) / 100) * price }, total, payDays: b.payDays, rating: b.rating,
      source: { place: "Platforma xaridor so‘rovi", updated: DEMO_DATE.toISOString(), reliability: 92 }, partial: q < kg }, weatherRisk));
  }
  // Mahsulotning tez buzilishi xavfga qo‘shiladi
  for (const o of out) {
    o.riskScore = Math.round(o.riskScore + p.loss * (o.tr.hours / 24) * 8);
    o.risk = o.riskScore < 18 ? "past" : o.riskScore < 38 ? "o‘rta" : "yuqori";
  }
  // Qisman oluvchi xaridor: qolgan miqdor eng yaxshi bozor varianti orqali — butun partiya bo‘yicha solishtiriladi
  const fullMkt = out.filter((o) => o.kind !== "buyer").sort((a, b) => b.netPerKg - a.netPerKg)[0];
  const unsold = new Set<SellOption>();
  for (const o of out.filter((x) => x.partial)) {
    const rem = kg - o.kg;
    if (fullMkt) {
      const k = rem / fullMkt.kg;
      o.revenue += fullMkt.revenue * k;
      o.costs.remainder = fullMkt.total * k;
      o.total += o.costs.remainder;
      o.restVia = fullMkt.name; o.restKg = rem; o.km = Math.max(o.km, fullMkt.km); o.days = Math.max(o.days, fullMkt.days);
    } else unsold.add(o);
    o.buyerKg = o.kg; o.kg = kg; o.net = o.revenue - o.total; o.netPerKg = o.net / kg;
  }
  return out.filter((o) => !unsold.has(o)).sort((a, b) => b.net - a.net);
}
