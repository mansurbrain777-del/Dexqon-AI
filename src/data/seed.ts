/* ====== DEMO MA'LUMOTLAR — barchasi «Demo» deb belgilanadi. Haqiqiy integratsiya admin panel orqali ulanadi. ====== */
import { rng } from "@/lib/rng";
import { products, type ProductId } from "./products";
import { regions } from "./regions";
import { DEMO_DATE, REGION_K, sources, buyers, POI_TYPES, type Grade, type PriceType } from "./market";

export type PriceRow = {
  id: string; product: ProductId; source: string; price: number; prev: number; unit: "kg"; grade: Grade; region: string; place: string;
  type: PriceType; updated: string; reliability: number; verified: boolean; available: "Mavjud" | "Kam"; origin: "demo" | "admin" | "user";
};

export function buildPrices(): PriceRow[] {
  const r = rng(42), out: PriceRow[] = [];
  for (const p of products)
    for (const s of sources) {
      const price = Math.round((p.base * s.k * (1 + (r() - 0.5) * 0.04)) / 50) * 50;
      const prev = Math.round((price * (1 + (r() - 0.55) * 0.12)) / 50) * 50;
      const updated = new Date(DEMO_DATE.getTime() - (s.hoursAgo + r() * 2) * 3600e3);
      out.push({
        id: `${p.id}-${s.id}`, product: p.id, source: s.id, price, prev, unit: "kg",
        grade: r() < 0.6 ? "A" : r() < 0.8 ? "B" : "C", region: s.region, place: s.name, type: s.type,
        updated: updated.toISOString(), reliability: s.verified ? Math.round(86 + r() * 12) : Math.round(45 + r() * 20),
        verified: s.verified, available: r() < 0.9 ? "Mavjud" : "Kam", origin: "demo",
      });
    }
  return out;
}

export type Listing = {
  id: string; product: ProductId; kg: number; left: number; price: number; grade: Grade; region: string; farmer: string; owner?: string;
  rating: number; harvest: string; cert: string; delivery: boolean; status: "active" | "sold" | "hidden"; created: string; description?: string;
};

export function buildListings(): Listing[] {
  const r = rng(11);
  const farmers = ["Sherzod Karimov", "Dilnoza Rahimova", "Bekzod Toshev", "Gulnora Aliyeva", "Jasur Ergashev", "Madina Qodirova", "Otabek Nazarov", "Feruza Yusupova"];
  const regs = ["NV", "SA", "BU", "FA", "AN", "QA", "SU", "TV", "XO", "JI"];
  return Array.from({ length: 16 }, (_, k) => {
    const p = products[k % products.length], reg = regs[k % regs.length], kg = Math.round((200 + r() * 4800) / 50) * 50;
    const harvest = new Date(DEMO_DATE.getTime() - Math.round(r() * 5) * 864e5);
    return {
      id: `L${100 + k}`, product: p.id, kg, left: kg, price: Math.round((p.base * REGION_K[reg] * (1.18 + r() * 0.25)) / 50) * 50,
      grade: (["A", "A", "B", "C"] as Grade[])[Math.floor(r() * 4)], region: reg, farmer: farmers[k % farmers.length],
      owner: k % farmers.length === 0 ? "dehqon@demo.uz" : undefined, rating: +(3.9 + r() * 1.1).toFixed(1),
      harvest: harvest.toISOString().slice(0, 10), cert: r() < 0.4 ? "GlobalG.A.P. (demo)" : r() < 0.5 ? "Organik (demo)" : "",
      delivery: r() < 0.5, status: "active", created: harvest.toISOString(),
    };
  });
}

export type Order = {
  id: string; date: string; product: ProductId; kg: number; price: number; revenue: number; cost: number; transport: number; waste: number;
  buyer: string; buyerEmail?: string; farmer?: string; listing?: string; region: string; direct: boolean; wholesaleRef: number;
  status: "new" | "confirmed" | "shipped" | "delivered" | "done" | "cancelled";
};

/** Fermer savdo tarixi — analitika uchun 12 oy */
export function buildOrders(): Order[] {
  const r = rng(99), out: Order[] = [], bnames = buyers.map((b) => b.name), regs = ["SA", "NV", "BU", "TK"];
  for (let m = 11; m >= 0; m--) {
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const p = products[Math.floor(r() * 5)], kg = Math.round((100 + r() * 900) / 10) * 10, price = Math.round((p.base * (1.1 + r() * 0.4)) / 50) * 50;
      const d = new Date(DEMO_DATE.getFullYear(), DEMO_DATE.getMonth() - m, 1 + Math.floor(r() * 27));
      const cost = Math.round(p.base * 0.45), trans = Math.round(50000 + r() * 250000), waste = Math.round(kg * r() * 0.05);
      out.push({
        id: `O${out.length + 1000}`, date: d.toISOString().slice(0, 10), product: p.id, kg, price, revenue: kg * price, cost: kg * cost,
        transport: trans, waste, buyer: bnames[Math.floor(r() * bnames.length)], farmer: "dehqon@demo.uz", region: regs[Math.floor(r() * regs.length)],
        direct: r() < 0.7, status: m === 0 && k < 2 ? "shipped" : "done", wholesaleRef: Math.round(p.base),
      });
    }
  }
  return out;
}

/** Bayram talabi koeffitsienti */
export function holidayBoost(d: Date) {
  const m = d.getMonth(), day = d.getDate();
  if (m === 2 && day >= 14 && day <= 23) return 0.08; // Navro‘z
  if (m === 11 && day >= 24) return 0.06; // Yangi yil
  if ((m === 2 && day >= 25) || (m === 3 && day <= 3)) return 0.05; // Ramazon hayiti (demo)
  return 0;
}

export type Point = { t: number; v: number };

/** Kunlik narx tarixi (2 yil) — prognoz modeli uchun */
export function buildHistory(productId: ProductId, days = 730): Point[] {
  const p = products.find((x) => x.id === productId)!;
  const r = rng(productId.length * 1000 + p.base), out: Point[] = [];
  const start = DEMO_DATE.getTime() - days * 864e5;
  let shock = 0;
  for (let k = 0; k <= days; k++) {
    const d = new Date(start + k * 864e5), mf = d.getMonth() + d.getDate() / 30;
    const season = 1 + p.amp * Math.cos((2 * Math.PI * (mf - p.peak)) / 12);
    const infl = Math.pow(1.1, (k - days) / 365);
    if (r() < 0.01) shock = (r() - 0.3) * 0.18;
    shock *= 0.96;
    const v = ((p.base * season) / (1 + p.amp * Math.cos((2 * Math.PI * (10.9 - p.peak)) / 12))) * infl * (1 + holidayBoost(d) + shock + (r() - 0.5) * 0.05);
    out.push({ t: d.getTime(), v: Math.round(v) });
  }
  return out;
}

export type Poi = { id: string; region: string; type: string; x: number; y: number; name: string; demand: number; supply: number };
export function buildPoi(): Poi[] {
  const r = rng(7), out: Poi[] = [], types = Object.keys(POI_TYPES);
  for (const reg of regions) {
    const n = reg.code === "TK" ? 6 : 4, spread = reg.code === "TK" ? 14 : 40;
    for (let k = 0; k < n; k++) {
      const t = types[Math.floor(r() * types.length)];
      out.push({
        id: reg.code + k, region: reg.code, type: t, x: reg.point[0] + (r() - 0.5) * spread, y: reg.point[1] + (r() - 0.5) * (reg.code === "TK" ? 14 : 30),
        name: `${POI_TYPES[t].name} · ${reg.city}`, demand: Math.round(200 + r() * 3000), supply: Math.round(100 + r() * 3000),
      });
    }
  }
  return out;
}

export type Bid = { bidder: string; name: string; amount: number; t: number };
export type Auction = {
  id: string; product: ProductId; kg: number; region: string; owner: string; farmer: string; start: number; reserve: number;
  marketRef: number; end: number; bids: Bid[]; status: "live" | "ended"; grade: Grade;
};
export function buildAuctions(now: number): Auction[] {
  return [
    { id: "A-301", product: "grape", kg: 2000, region: "SA", owner: "dehqon@demo.uz", farmer: "Sherzod Karimov", start: 11000, reserve: 12500, marketRef: 12000, end: now + 3 * 3600e3, grade: "A", status: "live",
      bids: [{ bidder: "b2b@demo.uz", name: "Korzinka Samarqand", amount: 11600, t: now - 40 * 60e3 }, { bidder: "export@demo.uz", name: "Agro Export Group", amount: 11300, t: now - 90 * 60e3 }] },
    { id: "A-302", product: "potato", kg: 8000, region: "NV", owner: "farmer2@demo.uz", farmer: "Bekzod Toshev", start: 3600, reserve: 4000, marketRef: 4000, end: now + 26 * 3600e3, grade: "B", status: "live",
      bids: [{ bidder: "b2b@demo.uz", name: "Korzinka Samarqand", amount: 3800, t: now - 3 * 3600e3 }] },
    { id: "A-303", product: "apple", kg: 5000, region: "FA", owner: "farmer3@demo.uz", farmer: "Gulnora Aliyeva", start: 8200, reserve: 9000, marketRef: 9400, end: now + 50 * 3600e3, grade: "A", status: "live", bids: [] },
    { id: "A-299", product: "onion", kg: 12000, region: "BU", owner: "farmer4@demo.uz", farmer: "Jasur Ergashev", start: 2200, reserve: 2400, marketRef: 2600, end: now - 20 * 3600e3, grade: "B", status: "ended",
      bids: [{ bidder: "export@demo.uz", name: "Agro Export Group", amount: 2650, t: now - 22 * 3600e3 }, { bidder: "b2b@demo.uz", name: "Korzinka Samarqand", amount: 2500, t: now - 25 * 3600e3 }] },
  ];
}

export type TraceEvent = { t: string; step: string; who: string; place: string; note: string; prev: string; hash: string };
export type Batch = { id: string; product: ProductId; kg: number; farmer: string; region: string; harvest: string; events: TraceEvent[] };

export type WasteItem = { id: string; product: ProductId; kg: number; daysLeft: number; cosmetic: boolean; checked: boolean; region: string };
export function buildWaste(): WasteItem[] {
  return [
    { id: "W1", product: "tomato", kg: 400, daysLeft: 2, cosmetic: false, checked: true, region: "NV" },
    { id: "W2", product: "cucumber", kg: 250, daysLeft: 1, cosmetic: true, checked: true, region: "SA" },
    { id: "W3", product: "apple", kg: 900, daysLeft: 12, cosmetic: true, checked: false, region: "FA" },
    { id: "W4", product: "grape", kg: 180, daysLeft: 3, cosmetic: false, checked: true, region: "SA" },
  ];
}

export type Notice = { id: string; t: string; kind: string; title: string; body: string; href?: string; read: boolean; user?: string };
export function buildNotices(): Notice[] {
  const t = (h: number) => new Date(DEMO_DATE.getTime() - h * 3600e3).toISOString();
  return [
    { id: "n1", t: t(1), kind: "priceUp", title: "Pomidor narxi 6% oshdi", body: "Samarqand «Siyob» bozorida pomidor 8 000 so‘m/kg dan oshdi.", href: "/narxlar", read: false },
    { id: "n2", t: t(3), kind: "buyer", title: "Yangi xaridor so‘rovi", body: "Havas — Toshkent: 500 kg kartoshka, 5 600 so‘m/kg, to‘lov 7 kun.", href: "/xaridorlar", read: false },
    { id: "n3", t: t(7), kind: "weather", title: "Sovuq ogohlantirishi", body: "Navoiyda 3 kundan so‘ng −2°C kutilmoqda. Issiqxonani yoping.", href: "/ob-havo", read: false },
    { id: "n4", t: t(20), kind: "auction", title: "Auksion A-301: yangi taklif", body: "Korzinka Samarqand 11 600 so‘m/kg taklif qildi.", href: "/auksion", read: true },
    { id: "n5", t: t(30), kind: "order", title: "Buyurtma O1062 yo‘lda", body: "TezYuk Logistics yukni oldi. Taxminiy yetkazish: ertaga 14:00.", href: "/marketplace", read: true },
  ];
}
