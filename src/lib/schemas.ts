import { z } from "zod";
import { productIds } from "@/data/products";
import { regions } from "@/data/regions";

const regionCodes = regions.map((r) => r.code) as [string, ...string[]];
export const product = z.enum(productIds, { message: "Mahsulotni tanlang" });
export const region = z.enum(regionCodes, { message: "Hududni tanlang" });
export const grade = z.enum(["A", "B", "C"]);
const kg = z.coerce.number().positive("Miqdor musbat bo‘lsin").max(1_000_000, "Juda katta miqdor");
const money = z.coerce.number().min(0).max(10_000_000);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email noto‘g‘ri"),
  password: z.string().min(6, "Parol kamida 6 belgi"),
});
export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Ismingizni kiriting").max(80),
  role: z.enum(["farmer", "buyer", "b2b", "logistics"]),
  region,
});

export const aiSchema = z.object({
  text: z.string().trim().min(1, "Savol bo‘sh").max(500).optional(),
  product: product.optional(),
  kg: kg.optional(),
  region: region.optional(),
  grade: grade.optional(),
  cost: money.optional(),
});

export const sellSchema = z.object({ product, kg, region, grade: grade.default("B"), cost: money.default(0) });

export const listingSchema = z.object({
  product, region, grade,
  kg: z.coerce.number().int().min(10, "Kamida 10 kg").max(500_000),
  price: z.coerce.number().int().min(100, "Narx juda past").max(1_000_000),
  harvest: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Sana noto‘g‘ri"),
  delivery: z.boolean().default(false),
  cert: z.string().trim().max(60).default(""),
  description: z.string().trim().max(1000).optional(),
});

export const orderSchema = z.object({ listing: z.string().min(1), kg: z.coerce.number().int().min(1) });
export const orderStatusSchema = z.object({ status: z.enum(["confirmed", "shipped", "delivered", "done", "cancelled"]) });
export const messageSchema = z.object({ text: z.string().trim().min(1).max(1000), offer: z.coerce.number().int().min(100).max(1_000_000).optional() });
export const complaintSchema = z.object({ reason: z.string().trim().min(5, "Sababini yozing").max(500) });

export const bidSchema = z.object({ amount: z.coerce.number().int().min(100) });
export const auctionSchema = z.object({
  product, region, grade,
  kg: z.coerce.number().int().min(100).max(500_000),
  start: z.coerce.number().int().min(100),
  reserve: z.coerce.number().int().min(100),
  hours: z.coerce.number().int().min(1).max(168),
});

export const logisticsSchema = z.object({ product, kg, from: region, to: region });
export const priceSchema = z.object({
  product, region,
  place: z.string().trim().min(2).max(120),
  type: z.enum(["wholesale", "retail", "offer", "official", "export"]),
  price: z.coerce.number().int().min(50).max(1_000_000),
  grade: grade.default("A"),
});
export const batchSchema = z.object({ product, region, kg: z.coerce.number().int().min(1), harvest: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
export const traceEventSchema = z.object({ step: z.string().trim().min(2).max(80), place: z.string().trim().min(2).max(120), note: z.string().trim().max(200).default("") });
export const wasteSchema = z.object({ product, region, kg: z.coerce.number().int().min(1), daysLeft: z.coerce.number().int().min(0).max(365), cosmetic: z.boolean().default(false) });
export const farmSchema = z.object({
  name: z.string().trim().min(2).max(60), crop: product,
  area: z.coerce.number().positive().max(10_000),
  planted: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), harvest: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  irrigation: z.string().trim().max(40), stage: z.coerce.number().int().min(0).max(4),
  yieldT: z.coerce.number().min(0).max(100_000), soil: z.coerce.number().min(0).max(100), temp: z.coerce.number().min(-40).max(60),
});
export const aiCfgSchema = z.object({
  wPrice: z.coerce.number().min(0).max(100), wDist: z.coerce.number().min(0).max(100), wPay: z.coerce.number().min(0).max(100),
  wRating: z.coerce.number().min(0).max(100), wQuality: z.coerce.number().min(0).max(100),
  minHistory: z.coerce.number().int().min(30).max(730), maxHorizon: z.coerce.number().int().min(1).max(180),
});

const stallItem = z.object({
  product, price: z.coerce.number().int().min(100, "Narx juda past").max(500000), grade: z.enum(["A", "B", "C"]).default("A"), inStock: z.coerce.boolean().default(true),
});
export const stallSchema = z.object({
  market: z.string().trim().min(3, "Bozor nomini kiriting").max(80),
  region: z.string().refine((c) => regions.some((r) => r.code === c), "Hududni tanlang"),
  row: z.string().trim().min(1, "Qatorni kiriting").max(6),
  number: z.coerce.number().int().min(1).max(9999),
  seller: z.string().trim().min(2, "Sotuvchi ismini kiriting").max(60),
  phone: z.string().trim().max(20).optional(),
  items: z.array(stallItem).min(1, "Kamida bitta mahsulot").max(12),
});
export const stallUpdateSchema = z.object({ items: z.array(stallItem).min(1).max(12) });
