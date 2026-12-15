import type { ProductId } from "@/data/products";
import type { Grade } from "@/data/market";

const SYN: Record<ProductId, string[]> = {
  tomato: ["pomidor", "pamidor", "помидор", "томат", "tomato"],
  potato: ["kartoshka", "картош", "картофел", "potato"],
  onion: ["piyoz", "лук", "onion"],
  cucumber: ["bodring", "огур", "cucumber"],
  carrot: ["sabzi", "морков", "carrot"],
  apple: ["olma", "яблок", "apple"],
  grape: ["uzum", "виноград", "grape"],
};
const REG_SYN: Record<string, string[]> = {
  AN: ["andijon", "андижан"], BU: ["buxoro", "бухар", "bukhara"], FA: ["farg", "фергана", "fergana"], JI: ["jizzax", "джизак"],
  QR: ["qoraqalpog", "nukus", "каракалпак", "нукус"], QA: ["qashqadaryo", "qarshi", "кашкадар", "карши"], XO: ["xorazm", "urganch", "хорезм"],
  NG: ["namangan", "наманган"], NV: ["navoiy", "navoi", "навои"], SA: ["samarqand", "самарканд", "samarkand"], SI: ["sirdaryo", "guliston", "сырдар"],
  SU: ["surxondaryo", "termiz", "сурхандар", "термез"], TV: ["toshkent viloyat", "ташкентская"], TK: ["toshkent", "ташкент", "tashkent"],
};

export type ParsedQuery = { product: ProductId | null; region: string | null; kg: number | null; grade: Grade | null };

/** Erkin matndan mahsulot, hudud, miqdor va navni ajratadi (uz / ru / en) */
export function parseQuery(text: string): ParsedQuery {
  const s = " " + String(text).toLowerCase().replace(/[‘’ʻ`']/g, "'") + " ";
  const product = ((Object.keys(SYN) as ProductId[]).find((k) => SYN[k].some((w) => s.includes(w))) ?? null);
  const region = Object.keys(REG_SYN).find((k) => REG_SYN[k].some((w) => s.includes(w))) ?? null;
  let kg: number | null = null;
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilo|кг|килог|t\b|tonna|тонн|ton|т\b|ц|sentner|центнер)?/);
  if (m) {
    kg = +m[1].replace(",", ".");
    const u = m[2] || "kg";
    if (/^(t|tonna|тонн|ton|т)/.test(u)) kg *= 1000;
    else if (/^(ц|sentner|центнер)/.test(u)) kg *= 100;
  }
  const grade: Grade | null = /\b(a nav|a sort|сорт a|grade a|oliy|premium)\b/.test(s) ? "A"
    : /\b(c nav|сорт c|grade c|past sifat|brak)\b/.test(s) ? "C"
    : /\b(b nav|сорт b|grade b|o'rta)\b/.test(s) ? "B" : null;
  return { product, region, kg: kg && kg > 0 ? kg : null, grade };
}
