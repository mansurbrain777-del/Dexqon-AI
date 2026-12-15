import "server-only";
import { promises as fsp } from "node:fs";
import path from "node:path";
import snapshot from "@/data/korzinka-snapshot.json";
import type { ProductId } from "@/data/products";

/** Korzinka.uz ochiq katalog API’si (sayt frontendi ishlatadigan) — https://catalog.korzinka.uz/api */
const API = "https://catalog.korzinka.uz/api";
const TTL = 60 * 60 * 1000;

export type KItem = { id: number; uz: string; ru: string; price: number | null; old: number | null; tag: string | null; unit: string; weight: string | null; promo: string[]; img: string | null };
export type KData = {
  source: string; fetchedAt: string; live: boolean;
  period: { from: string; to: string } | null;
  catalog: { id: number; title: string; start: string; end: string };
  superPrices: KItem[];
  produce: { catalog: number; group: number; items: KItem[] }[];
};
export type KProduce = { product: ProductId; name: string; min: number; median: number; max: number; stores: number; perKgNote?: string };

type RawProduct = {
  id: number; title_uz: string; title_ru: string; weight_param: string | null; small_image_url: string | null;
  prices: { actual_price: string | null; old_price: string | null; product_type: string; price_tag_title_uz: string | null };
  promotion_tags?: { value?: string; title_uz?: string }[];
};
type RawCatalog = { id: number; title_uz: string; start_date: string; end_date: string; categories: { title_uz: string | null; title_en: string | null; get_products: number }[] };

const num = (s: string | null) => Number(String(s ?? "").replace(/\D/g, "")) || null;
const clean = (s: string) => s.replace(/^[^\p{L}\d]+/u, "").trim();
const item = (p: RawProduct): KItem => ({
  id: p.id, uz: clean(p.title_uz), ru: clean(p.title_ru), price: num(p.prices.actual_price), old: num(p.prices.old_price),
  tag: p.prices.price_tag_title_uz, unit: p.prices.product_type === "Весовой" ? "kg" : "dona", weight: p.weight_param,
  promo: (p.promotion_tags ?? []).map((t) => t.title_uz ?? t.value ?? "").filter((x) => x && x !== "1"), img: p.small_image_url,
});

async function j<T>(url: string, body?: object): Promise<T> {
  const r = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Korzinka API ${r.status}`);
  return r.json() as Promise<T>;
}
const products = async (group: number) => (await j<{ data: RawProduct[] }>(`${API}/mobile/catalogs/category/products`, { get_products: group })).data.map(item);

async function fetchLive(): Promise<KData> {
  const list = (await j<{ data: RawCatalog[] }>(`${API}/mobile/catalogs-list`)).data;
  const weekly = list.find((c) => c.categories.some((k) => k.title_en === "Super prices of the week")) ?? list[0];
  const sup = weekly.categories.find((k) => k.title_en === "Super prices of the week") ?? weekly.categories[0];
  const superPrices = await products(sup.get_products);
  const groups = list.flatMap((c) => c.categories.filter((k) => /Meva va sabzavot/i.test(k.title_uz ?? "")).map((k) => ({ catalog: c.id, group: k.get_products })));
  const produce = (await Promise.allSettled(groups.map(async (g) => ({ ...g, items: await products(g.group) }))))
    .flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const promo = superPrices.flatMap((p) => p.promo).find((x) => /\d{2}\.\d{2}\.\d{4}-\d{2}\.\d{2}\.\d{4}/.test(x));
  const iso = (d: string) => d.split(".").reverse().join("-");
  return {
    source: "https://korzinka.uz/catalog/super-prices-of-the-week", fetchedAt: new Date().toISOString(), live: true,
    period: promo ? { from: iso(promo.slice(0, 10)), to: iso(promo.slice(11, 21)) } : null,
    catalog: { id: weekly.id, title: weekly.title_uz, start: weekly.start_date, end: weekly.end_date },
    superPrices: superPrices.map((p) => ({ ...p, promo: p.promo.filter((x) => x !== promo) })), produce,
  };
}

const g = globalThis as unknown as { __korzinka?: { at: number; data: KData }; __kzTimer?: NodeJS.Timeout; __kzHist?: KHist[] };

/** Haqiqiy narx tarixi: har jonli yuklashda (≥50 daqiqa oralig‘ida) mahsulotlar medianasi yoziladi */
export type KHist = { t: string; m: Partial<Record<ProductId, number>> };
const HFILE = path.join(path.dirname(process.env.DATA_FILE || path.join(process.cwd(), ".data", "db.json")), "korzinka-history.json");
async function loadHist(): Promise<KHist[]> {
  if (g.__kzHist) return g.__kzHist;
  try { g.__kzHist = JSON.parse(await fsp.readFile(HFILE, "utf8")) as KHist[]; } catch { g.__kzHist = []; }
  if (!g.__kzHist.length) { const s = { ...(snapshot as Omit<KData, "live">), live: false } as KData; g.__kzHist.push({ t: s.fetchedAt, m: medians(s) }); }
  return g.__kzHist;
}
const medians = (d: KData) => Object.fromEntries(produceIndex(d).map((k) => [k.product, k.median])) as KHist["m"];
async function record(d: KData) {
  const h = await loadHist();
  if (h.length && Date.now() - new Date(h[h.length - 1].t).getTime() < 50 * 60e3) return;
  h.push({ t: d.fetchedAt, m: medians(d) });
  if (h.length > 24 * 400) h.splice(0, h.length - 24 * 400);
  await fsp.mkdir(path.dirname(HFILE), { recursive: true }).catch(() => {});
  await fsp.writeFile(HFILE, JSON.stringify(h)).catch(() => {});
}
export async function korzinkaHistory() { return loadHist(); }

// Fon rejimida har soatda yangilash (sahifaga hech kim kirmasa ham tarix to‘planadi)
if (!g.__kzTimer && process.env.NEXT_PHASE !== "phase-production-build") {
  g.__kzTimer = setInterval(() => { g.__korzinka = undefined; void getKorzinka(); }, TTL);
  g.__kzTimer.unref?.();
}

/** Jonli ma’lumot (1 soat kesh). Tarmoq xatosida oxirgi kesh yoki loyihadagi snapshot qaytadi. */
export async function getKorzinka(): Promise<KData> {
  if (g.__korzinka && Date.now() - g.__korzinka.at < TTL) return g.__korzinka.data;
  try {
    const data = await fetchLive();
    if (!data.superPrices.length) throw new Error("bo‘sh javob");
    g.__korzinka = { at: Date.now(), data };
    void record(data);
    return data;
  } catch {
    if (g.__korzinka) return { ...g.__korzinka.data, live: false };
    const s = snapshot as Omit<KData, "live">;
    return { ...s, superPrices: s.superPrices.map((p) => ({ ...p, promo: p.promo.filter((x) => !/^\d{2}\.\d{2}/.test(x)) })), live: false };
  }
}

const MAP: [ProductId, RegExp][] = [["tomato", /pomidor/i], ["cucumber", /bodring/i], ["onion", /piyoz/i], ["potato", /kartoshka/i], ["carrot", /sabzi/i], ["apple", /olma/i], ["grape", /uzum/i]];

/** Bizning 7 mahsulot bo‘yicha Korzinka filiallaridagi chakana narx (so‘m/kg): min / mediana / max */
export function produceIndex(d: KData): KProduce[] {
  const out: KProduce[] = [];
  for (const [product, re] of MAP) {
    const vals: number[] = [];
    let name = "", note: string | undefined;
    for (const cat of d.produce)
      for (const it of [...cat.items, ...d.superPrices]) {
        if (!re.test(it.uz) || !it.price) continue;
        const pack = it.uz.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
        const k = pack ? parseFloat(pack[1].replace(",", ".")) || 1 : 1;
        if (k > 1) note = `${it.uz} — 1 kg ga qayta hisoblandi`;
        vals.push(Math.round(it.price / k));
        name ||= it.uz;
      }
    if (!vals.length) continue;
    const s = [...new Set(vals)].sort((a, b) => a - b), all = vals.sort((a, b) => a - b);
    out.push({ product, name, min: s[0], max: s[s.length - 1], median: all[Math.floor(all.length / 2)], stores: d.produce.filter((c) => c.items.some((i) => re.test(i.uz))).length, perKgNote: note });
  }
  return out;
}
