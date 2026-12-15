import { productById } from "@/data/products";
import { sum } from "@/lib/rng";

export type QualityResult = { ok: false; reason: string } | { ok: true; ripeness: number; blemish: number; uniform: number; score: number; grade: "A" | "B" | "C" };

/** Rasm piksellari bo‘yicha evristik sifat bahosi: yetilganlik rangi, dog‘lar, bir xillik */
export function analyzePixels(data: Uint8ClampedArray, productId: string): QualityResult {
  const p = productById(productId);
  if (!p) return { ok: false, reason: "Mahsulot topilmadi" };
  let n = 0, ripe = 0, dark = 0;
  const ls: number[] = [];
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < 0.08 && l > 0.82) continue; // oq fon
    let h = 0;
    if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    n++; ls.push(l);
    const [a, z] = p.hue, inHue = a <= z ? h >= a && h <= z : h >= a || h <= z;
    if (inHue && d > 0.25) ripe++;
    if (l < 0.18) dark++;
  }
  if (n < 50) return { ok: false, reason: "Rasmda mahsulot aniqlanmadi. Mahsulotni yaqinroqdan, yorug‘ joyda suratga oling." };
  const ripeness = (ripe / n) * 100, blemish = (dark / n) * 100, meanL = sum(ls) / n;
  const uniform = 100 - Math.min(100, Math.sqrt(sum(ls.map((x) => (x - meanL) ** 2)) / n) * 300);
  const score = ripeness * 0.55 + (100 - blemish * 4) * 0.3 + uniform * 0.15;
  return { ok: true, ripeness, blemish, uniform, score, grade: score >= 70 ? "A" : score >= 50 ? "B" : "C" };
}
