import "server-only";
import { REGION_K } from "@/data/market";
import type { ProductId } from "@/data/products";
import type { PriceRow } from "@/data/seed";
import { isStale } from "@/lib/format";

/** Faqat tasdiqlangan va eskirmagan narxlar «jonli» hisoblanadi */
export const liveRows = (prices: PriceRow[], product: ProductId) => prices.filter((p) => p.product === product && p.verified && !isStale(p.updated));

/** Hududdagi ulgurji narx: bevosita yoki Navoiy narxidan hudud koeffitsienti orqali */
export function wholesaleIn(prices: PriceRow[], product: ProductId, reg: string) {
  const rows = liveRows(prices, product).filter((p) => p.type === "wholesale");
  const here = rows.find((p) => p.region === reg);
  if (here) return { v: here.price, src: here.place, derived: false };
  const base = rows.find((p) => p.region === "NV") ?? rows[0];
  if (!base) return null;
  return { v: Math.round(((base.price * (REGION_K[reg] ?? 1)) / (REGION_K[base.region] ?? 1)) / 50) * 50, src: base.place, derived: true };
}
