import type { ProductId } from "./products";

/** Demo «bugungi sana» — barcha demo vaqtlar shunga nisbatan */
export const DEMO_DATE = new Date("2026-11-29T09:00:00+05:00");
export const STALE_HOURS = 72;
export const FUEL_PRICE = 11000; // so‘m/l
export const USD_UZS = 12800;

/** Hududiy narx koeffitsienti (Navoiy ulgurji = 1.00) */
export const REGION_K: Record<string, number> = {
  AN: 1.02, BU: 1.0, FA: 1.04, JI: 0.98, QR: 0.97, QA: 1.03, XO: 0.99, NG: 1.01, NV: 1.0, SA: 1.06, SI: 1.0, SU: 1.05, TV: 1.12, TK: 1.22,
};

export type PriceType = "wholesale" | "retail" | "offer" | "official" | "export";
export const TYPE_LABEL: Record<PriceType, string> = {
  wholesale: "Ulgurji", retail: "Chakana", offer: "Xarid taklifi", official: "Rasmiy", export: "Eksport",
};

export type Source = {
  id: string; name: string; region: string; type: PriceType; k: number; kind: string; method: string; verified: boolean; hoursAgo: number;
};

export const sources: Source[] = [
  { id: "s1", name: "Navoiy ulgurji bozori", region: "NV", type: "wholesale", k: 1.0, kind: "Ulgurji bozor", method: "Hamkor kuzatuvchi", verified: true, hoursAgo: 3 },
  { id: "s2", name: "Samarqand «Siyob» bozori", region: "SA", type: "retail", k: 1.333, kind: "Dehqon bozori", method: "Hamkor kuzatuvchi", verified: true, hoursAgo: 5 },
  { id: "s3", name: "Toshkent «Oloy» bozori", region: "TK", type: "retail", k: 1.583, kind: "Dehqon bozori", method: "Hamkor kuzatuvchi", verified: true, hoursAgo: 8 },
  { id: "s4", name: "Havas", region: "TK", type: "retail", k: 1.75, kind: "Supermarket", method: "Ochiq narx yorlig‘i", verified: true, hoursAgo: 20 },
  { id: "s5", name: "Makro", region: "TK", type: "retail", k: 1.833, kind: "Supermarket", method: "Ochiq narx yorlig‘i", verified: true, hoursAgo: 26 },
  { id: "s6", name: "Korzinka", region: "TK", type: "retail", k: 2.0, kind: "Supermarket", method: "Ochiq narx yorlig‘i", verified: true, hoursAgo: 30 },
  { id: "s7", name: "Buxoro ulgurji bozori", region: "BU", type: "wholesale", k: 1.03, kind: "Ulgurji bozor", method: "Hamkor kuzatuvchi", verified: true, hoursAgo: 6 },
  { id: "s8", name: "Farg‘ona ulgurji bozori", region: "FA", type: "wholesale", k: 1.05, kind: "Ulgurji bozor", method: "Excel import", verified: true, hoursAgo: 80 },
  { id: "s9", name: "«Afsona» restorani — xarid taklifi", region: "SA", type: "offer", k: 1.42, kind: "Restoran taklifi", method: "Platforma so‘rovi", verified: true, hoursAgo: 12 },
  { id: "s10", name: "Davlat statistika qo‘mitasi (o‘rtacha)", region: "TK", type: "official", k: 1.4, kind: "Rasmiy statistika", method: "Oylik byulleten", verified: true, hoursAgo: 24 * 18 },
  { id: "s11", name: "Eksport narxi (FOB, demo)", region: "TK", type: "export", k: 1.25, kind: "Eksport", method: "Bojxona ma’lumoti", verified: true, hoursAgo: 24 * 9 },
  { id: "s12", name: "Foydalanuvchi xabari — Qarshi bozori", region: "QA", type: "retail", k: 1.36, kind: "Dehqon bozori", method: "Foydalanuvchi kiritgan", verified: false, hoursAgo: 4 },
];

export type Grade = "A" | "B" | "C";

export type Buyer = {
  id: string; name: string; type: string; region: string; rating: number; pay: string; payDays: number; pickup: boolean; quality: Grade;
  /** mahsulot → [hajm kg, narx so‘m/kg] */
  demand: Partial<Record<ProductId, [number, number]>>;
};

export const buyers: Buyer[] = [
  { id: "b1", name: "«Afsona» restorani", type: "Restoran", region: "SA", rating: 4.8, pay: "Darhol", payDays: 0, pickup: false, quality: "A", demand: { tomato: [100, 8500], potato: [150, 5200], cucumber: [60, 7800], onion: [80, 3600] } },
  { id: "b2", name: "Korzinka — Samarqand filiali", type: "Supermarket", region: "SA", rating: 4.6, pay: "14 kun", payDays: 14, pickup: true, quality: "A", demand: { tomato: [300, 8200], potato: [300, 5000], apple: [500, 11500], carrot: [200, 4100] } },
  { id: "b3", name: "«Navoiy Oshxona» MChJ", type: "Oshxona", region: "NV", rating: 4.3, pay: "Darhol", payDays: 0, pickup: true, quality: "B", demand: { tomato: [100, 7600], potato: [100, 4800], onion: [150, 3200], carrot: [80, 3600] } },
  { id: "b4", name: "Buxoro konserva zavodi", type: "Qayta ishlash", region: "BU", rating: 4.1, pay: "30 kun", payDays: 30, pickup: true, quality: "C", demand: { tomato: [2000, 5200], cucumber: [1500, 3900], grape: [1000, 7000], apple: [1500, 6000] } },
  { id: "b5", name: "Havas — Toshkent markaziy ombor", type: "Supermarket", region: "TK", rating: 4.7, pay: "7 kun", payDays: 7, pickup: true, quality: "A", demand: { tomato: [500, 9000], potato: [500, 5600], onion: [400, 3800], grape: [300, 15000], apple: [400, 12000] } },
  { id: "b6", name: "«Mehr» xayriya oshxonasi", type: "Xayriya", region: "NV", rating: 4.9, pay: "Xayriya", payDays: 0, pickup: true, quality: "C", demand: { tomato: [80, 0], potato: [120, 0], carrot: [60, 0] } },
  { id: "b7", name: "Agro Export Group", type: "Eksportchi", region: "TK", rating: 4.4, pay: "21 kun", payDays: 21, pickup: true, quality: "A", demand: { grape: [5000, 14500], apple: [8000, 10800], onion: [10000, 3300] } },
  { id: "b8", name: "«Registon» kafesi", type: "Restoran", region: "SA", rating: 4.2, pay: "Darhol", payDays: 0, pickup: false, quality: "B", demand: { tomato: [50, 8000], cucumber: [40, 7200], potato: [60, 5000] } },
];

export type Vehicle = { id: string; name: string; cap: number; l100: number; perKm: number; cold: boolean };
export const vehicles: Vehicle[] = [
  { id: "labo", name: "Labo (0.8 t)", cap: 800, l100: 9, perKm: 900, cold: false },
  { id: "isuzu", name: "Isuzu (3 t)", cap: 3000, l100: 18, perKm: 1800, cold: false },
  { id: "isuzuR", name: "Isuzu refrijerator (3 t)", cap: 3000, l100: 22, perKm: 2600, cold: true },
  { id: "kamaz", name: "Kamaz (10 t)", cap: 10000, l100: 32, perKm: 3200, cold: false },
];

export const POI_TYPES: Record<string, { name: string; color: string }> = {
  bazaar: { name: "Dehqon bozori", color: "#F4C95D" },
  wholesale: { name: "Ulgurji bozor", color: "#10B981" },
  super: { name: "Supermarket", color: "#60A5FA" },
  rest: { name: "Restoran", color: "#F472B6" },
  farm: { name: "Fermer xo‘jaligi", color: "#B8F34A" },
  store: { name: "Ombor", color: "#A78BFA" },
  cold: { name: "Sovutgichli ombor", color: "#22D3EE" },
  hub: { name: "Logistika markazi", color: "#FB923C" },
};

/** AI moslashtirish og‘irliklari (admin sozlaydi) */
export const DEFAULT_AI_CFG = { wPrice: 40, wDist: 20, wPay: 15, wRating: 15, wQuality: 10, minHistory: 90, maxHorizon: 90 };
export type AiCfg = typeof DEFAULT_AI_CFG;
