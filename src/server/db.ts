import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DEFAULT_AI_CFG, DEMO_DATE, type AiCfg } from "@/data/market";
import { DEMO_USERS, type Role } from "@/data/users";
import type { ProductId } from "@/data/products";
import { buildStalls, type Stall } from "@/data/stalls";
import {
  buildAuctions, buildHistory, buildListings, buildNotices, buildOrders, buildPoi, buildPrices, buildWaste,
  type Auction, type Batch, type Listing, type Notice, type Order, type Point, type PriceRow, type TraceEvent, type WasteItem,
} from "@/data/seed";

export type User = { email: string; name: string; role: Role; region: string; salt: string; hash: string; blocked: boolean; created: string };
export type Message = { id: string; listing: string; from: string; fromName: string; text: string; t: string; offer?: number };
export type Complaint = { id: string; listing: string; by: string; reason: string; t: string; status: "open" | "resolved" };
export type AuditEntry = { t: string; who: string; action: string; detail: string };
export type Farm = { name: string; crop: ProductId; area: number; planted: string; harvest: string; irrigation: string; stage: number; yieldT: number; soil: number; temp: number };

export type DB = {
  version: number;
  users: User[];
  prices: PriceRow[];
  listings: Listing[];
  orders: Order[];
  auctions: Auction[];
  batches: Batch[];
  waste: WasteItem[];
  notices: Notice[];
  messages: Message[];
  complaints: Complaint[];
  audit: AuditEntry[];
  farms: Record<string, Farm>;
  stalls: Stall[];
  aiCfg: AiCfg;
  limits: { bidsPerMin: number; listingsPerDay: number };
};

const DB_VERSION = 2;
const FILE = process.env.DATA_FILE || path.join(process.cwd(), ".data", "db.json");

export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export function hashPassword(pass: string, salt = crypto.randomBytes(16).toString("hex")) {
  return { salt, hash: crypto.scryptSync(pass, salt, 32).toString("hex") };
}
export function verifyPassword(pass: string, u: Pick<User, "salt" | "hash">) {
  const h = crypto.scryptSync(pass, u.salt, 32);
  const ref = Buffer.from(u.hash, "hex");
  return ref.length === h.length && crypto.timingSafeEqual(h, ref);
}

/** Xesh-zanjir: har hodisa oldingisining xeshini o‘z ichiga oladi */
export function chainEvent(prev: string, e: Omit<TraceEvent, "prev" | "hash">): TraceEvent {
  const hash = sha256(prev + JSON.stringify(e));
  return { ...e, prev, hash };
}
export function verifyChain(events: TraceEvent[]) {
  let prev = "0".repeat(64);
  for (let i = 0; i < events.length; i++) {
    const { prev: p, hash, ...body } = events[i];
    if (p !== prev || sha256(prev + JSON.stringify(body)) !== hash) return i;
    prev = hash;
  }
  return -1;
}

function buildBatches(): Batch[] {
  const at = (d: number, h: number) => new Date(DEMO_DATE.getTime() - d * 864e5 + h * 3600e3).toISOString();
  const mk = (id: string, product: ProductId, kg: number, farmer: string, region: string, harvest: string, steps: [number, number, string, string, string, string][]): Batch => {
    let prev = "0".repeat(64);
    const events = steps.map(([d, h, step, who, place, note]) => {
      const e = chainEvent(prev, { t: at(d, h), step, who, place, note });
      prev = e.hash;
      return e;
    });
    return { id, product, kg, farmer, region, harvest, events };
  };
  return [
    mk("DN-2026-0412", "tomato", 1200, "Sherzod Karimov", "NV", "2026-11-24", [
      [5, 8, "Hosil yig‘ildi", "Sherzod Karimov", "Navoiy, Karmana tumani", "Nav A, 1 200 kg"],
      [5, 14, "Sifat tekshiruvi", "AI Sifat skaneri", "Ferma", "Ball 82/100 → A nav"],
      [4, 9, "Qadoqlandi", "Bahor dalasi", "Ferma ombori", "60 ta yashik × 20 kg"],
      [4, 16, "Transportga yuklandi", "TezYuk Logistics", "Navoiy", "Isuzu refrijerator, +4°C"],
      [3, 11, "Qabul qilindi", "Korzinka Samarqand", "Samarqand ombori", "1 176 kg (yo‘qotish 2%)"],
    ]),
    mk("DN-2026-0398", "grape", 800, "Dilnoza Rahimova", "SA", "2026-11-18", [
      [11, 7, "Hosil yig‘ildi", "Dilnoza Rahimova", "Samarqand, Urgut", "Husayni, 800 kg"],
      [11, 12, "Organik sertifikat tekshiruvi", "Organik (demo)", "Ferma", "Sertifikat № ORG-77"],
      [10, 9, "Sovutgichli omborga", "Samarqand sovutgich ombori", "Samarqand", "+2°C, namlik 90%"],
      [8, 10, "Eksportga jo‘natildi", "Agro Export Group", "Toshkent", "FOB, Qozog‘iston"],
    ]),
  ];
}

async function seed(): Promise<DB> {
  const users = DEMO_USERS.map(({ pass, ...u }) => ({ ...u, ...hashPassword(pass), blocked: false, created: DEMO_DATE.toISOString() }));
  return {
    version: DB_VERSION,
    users,
    prices: buildPrices(),
    listings: buildListings(),
    orders: buildOrders(),
    auctions: buildAuctions(Date.now()),
    batches: buildBatches(),
    waste: buildWaste(),
    notices: buildNotices(),
    messages: [
      { id: "m1", listing: "L100", from: "xaridor@demo.uz", fromName: "Aziza Mirzayeva", text: "Assalomu alaykum! 300 kg olsam, narxni biroz tushirasizmi?", t: new Date(DEMO_DATE.getTime() - 5 * 3600e3).toISOString(), offer: 6800 },
    ],
    complaints: [],
    audit: [{ t: DEMO_DATE.toISOString(), who: "tizim", action: "Demo ma’lumotlar yaratildi", detail: "seed" }],
    farms: {
      "dehqon@demo.uz": { name: "Bahor dalasi", crop: "tomato", area: 1.2, planted: "2026-09-25", harvest: "2026-12-09", irrigation: "Tomchilatib", stage: 2, yieldT: 3.2, soil: 42, temp: 18 },
    },
    stalls: buildStalls(),
    aiCfg: { ...DEFAULT_AI_CFG },
    limits: { bidsPerMin: 5, listingsPerDay: 10 },
  };
}

type Store = { db: DB; saving?: NodeJS.Timeout };
const g = globalThis as unknown as { __dehqonStore?: Promise<Store> };

async function load(): Promise<Store> {
  try {
    const raw = JSON.parse(await fs.promises.readFile(FILE, "utf8")) as DB;
    if (raw.version === DB_VERSION) {
      raw.stalls ??= buildStalls(); // eski bazaga rastalar qo‘shiladi, qolgan ma’lumot saqlanadi
      return { db: raw };
    }
  } catch {
    // fayl yo‘q yoki buzilgan — yangidan yaratamiz
  }
  const db = await seed();
  await persist(db);
  return { db };
}

async function persist(db: DB) {
  try {
    await fs.promises.mkdir(path.dirname(FILE), { recursive: true });
    await fs.promises.writeFile(FILE, JSON.stringify(db));
  } catch (e) {
    console.warn("[db] saqlab bo‘lmadi (faqat xotirada ishlaydi):", (e as Error).message);
  }
}

export async function getDb(): Promise<DB> {
  g.__dehqonStore ??= load();
  return (await g.__dehqonStore).db;
}

/** O‘zgartirish + diskka kechiktirib saqlash */
export async function mutate<T>(fn: (db: DB) => T): Promise<T> {
  const store = await (g.__dehqonStore ??= load());
  const res = fn(store.db);
  clearTimeout(store.saving);
  store.saving = setTimeout(() => void persist(store.db), 300);
  return res;
}

export async function resetDb() {
  const db = await seed();
  g.__dehqonStore = Promise.resolve({ db });
  await persist(db);
  return db;
}

export function audit(db: DB, who: string, action: string, detail = "") {
  db.audit.unshift({ t: new Date().toISOString(), who, action, detail });
  db.audit = db.audit.slice(0, 500);
}

const HIST: Partial<Record<ProductId, Point[]>> = {};
export const priceHistory = (p: ProductId) => (HIST[p] ??= buildHistory(p));
export const poi = buildPoi();
