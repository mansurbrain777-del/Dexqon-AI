import { buyers as allBuyers, type AiCfg, type Buyer, type Grade } from "@/data/market";
import type { ProductId } from "@/data/products";
import { roadKm } from "@/lib/geo";
import { sum } from "@/lib/rng";
import { acceptsGrade } from "./sell";
import { transportCost } from "./transport";

export type Candidate = { b: Buyer; cap: number; price: number; km: number; tr: number; netPerKg: number; score: number };
export type Plan = { buyers: (Candidate & { take: number })[]; kg: number; revenue: number; transport: number; net: number };

/** Xaridorlarni ball bo‘yicha saralash; bitta xaridorga vs bo‘lib sotish (≤10 nomzod, to‘liq qidiruv) */
export function matchBuyers({ product, kg, region, grade = "B" }: { product: ProductId; kg: number; region: string; grade?: Grade }, w: AiCfg, list: Buyer[] = allBuyers) {
  const cands: Candidate[] = list
    .filter((b) => b.demand[product] && b.demand[product]![1] > 0 && acceptsGrade(b.quality, grade))
    .map((b) => {
      const [cap, price] = b.demand[product]!, km = b.pickup ? 0 : roadKm(region, b.region);
      const tr = b.pickup ? 0 : transportCost(Math.min(cap, kg), km, product).cost;
      const netPerKg = price - tr / Math.min(cap, kg);
      const score = w.wPrice * (price / 15000) + w.wDist * (1 - Math.min(km, 800) / 800) + w.wPay * (1 - b.payDays / 30) + w.wRating * (b.rating / 5) + w.wQuality * (b.quality === grade ? 1 : 0.6);
      return { b, cap, price, km, tr, netPerKg, score: Math.round(score) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  const singles: Plan[] = cands.filter((c) => c.cap >= kg).map((c) => ({ buyers: [{ ...c, take: kg }], kg, revenue: kg * c.price, transport: c.tr, net: kg * c.price - c.tr }));
  let split: Plan | null = null;
  for (let mask = 1; mask < 1 << cands.length; mask++) {
    const set = cands.filter((_, i) => (mask >> i) & 1);
    if (set.length < 2) continue;
    let left = kg, revenue = 0, transport = 0;
    const parts: Plan["buyers"] = [];
    for (const c of [...set].sort((a, b) => b.netPerKg - a.netPerKg)) {
      if (left <= 0) break;
      const take = Math.min(left, c.cap);
      left -= take; revenue += take * c.price; transport += c.b.pickup ? 0 : transportCost(take, c.km, product).cost;
      parts.push({ ...c, take });
    }
    if (left > 0 || parts.length < set.length) continue;
    const net = revenue - transport;
    if (!split || net > split.net) split = { buyers: parts, kg, revenue, transport, net };
  }
  return { cands, singles: singles.sort((a, b) => b.net - a.net), split, coverable: sum(cands.map((c) => c.cap)) };
}
