import { productById } from "@/data/products";
import { buyers } from "@/data/market";
import type { WasteItem } from "@/data/seed";

export type WastePlan = { action: "check" | "discount" | "process" | "donate"; label: string; price?: number; note: string; expLoss: number; buyers?: { name: string }[] };

/** Isrofga qarshi: muddati, ko‘rinishi va tekshiruvga qarab eng yaxshi yo‘l */
export function wastePlan(it: WasteItem, wholesale: number | null): WastePlan {
  const p = productById(it.product)!;
  const expLoss = Math.min(100, (p.loss * 10) / Math.max(1, it.daysLeft) + (it.cosmetic ? 5 : 0));
  if (!it.checked) return { action: "check", label: "Avval sifatni tekshiring", note: "Iste’molga yaroqliligi tasdiqlanmagan mahsulot sotilmaydi va xayriya qilinmaydi.", expLoss };
  const processors = buyers.filter((b) => b.type === "Qayta ishlash" && b.demand[it.product]);
  if (it.daysLeft <= 1) {
    const charity = buyers.filter((b) => b.type === "Xayriya" && b.demand[it.product]);
    return { action: "donate", label: "Xayriyaga topshirish", note: "Muddati tugayapti — xayriya oshxonasiga bering (soliq imtiyozi, demo).", expLoss, buyers: charity };
  }
  if (it.cosmetic && processors.length) {
    const price = processors[0].demand[it.product]![1];
    return { action: "process", label: "Qayta ishlashga sotish", price, note: "Ko‘rinishi standart emas, lekin sharbat / konserva uchun yaroqli.", expLoss, buyers: processors };
  }
  const disc = it.daysLeft <= 3 ? 0.35 : it.daysLeft <= 7 ? 0.2 : 0.1;
  return { action: "discount", label: `Chegirma −${Math.round(disc * 100)}%`, price: wholesale ? Math.round((wholesale * (1 - disc)) / 50) * 50 : undefined, note: "Tez sotish uchun marketplace’da «Tez sotiladi» belgisi bilan joylanadi.", expLoss };
}
