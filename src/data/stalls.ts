import type { ProductId } from "./products";
import { rng } from "@/lib/rng";

/** Bozor rastasi: har biriga QR-kod — xaridor skanerlab sotuvchi va joriy narxlarni ko‘radi */
export type StallItem = { product: ProductId; price: number; grade: "A" | "B" | "C"; inStock: boolean };
export type Stall = {
  id: string; market: string; region: string; row: string; number: number;
  seller: string; phone?: string; owner?: string;
  items: StallItem[]; updated: string; created: string; scans: number; demo: boolean;
};

export const MARKETS: { name: string; region: string }[] = [
  { name: "Navoiy markaziy dehqon bozori", region: "NV" },
  { name: "Chorsu bozori", region: "TK" },
  { name: "Siyob bozori", region: "SA" },
  { name: "Andijon Jahon bozori", region: "AN" },
];

const SELLERS = ["Rustam aka", "Dilnoza opa", "Bahodir Qodirov", "Gulnora Ismoilova", "Sardor Yusupov", "Malika opa", "Jasur Toshmatov", "Ozoda Rahimova"];
const BASE: Record<ProductId, number> = { tomato: 8500, potato: 5200, onion: 2800, cucumber: 7200, carrot: 3600, apple: 11000, grape: 15000 };

export function buildStalls(now = Date.now()): Stall[] {
  const r = rng(77);
  const out: Stall[] = [];
  MARKETS.forEach((m, mi) => {
    for (let k = 0; k < 4; k++) {
      const pick = (Object.keys(BASE) as ProductId[]).filter(() => r() > 0.45).slice(0, 4);
      const items = (pick.length ? pick : (["tomato", "onion"] as ProductId[])).map((p) => ({
        product: p, price: Math.round((BASE[p] * (0.82 + r() * 0.3)) / 100) * 100, grade: (r() > 0.7 ? "B" : "A") as "A" | "B", inStock: r() > 0.1,
      }));
      out.push({
        id: `R-${m.region}-${String.fromCharCode(65 + k)}${10 + k * 3}`, market: m.name, region: m.region, row: String.fromCharCode(65 + k), number: 10 + k * 3,
        seller: SELLERS[(mi * 2 + k) % SELLERS.length], items, updated: new Date(now - r() * 20 * 3600e3).toISOString(),
        created: new Date(now - 30 * 864e5).toISOString(), scans: Math.round(r() * 140), demo: true,
      });
    }
  });
  return out;
}
