import type { Auction } from "@/data/seed";
import { fmt } from "@/lib/format";

/** Auksion taklifini tekshirish: tasdiqlangan xaridor, minimal qadam, shill-bidding, limit, shubhali narx */
export function validateBid(a: Auction, bid: { bidder: string; amount: number; verified: boolean }, now: number, bidsPerMin = 5): string | null {
  const top = a.bids[0]?.amount ?? a.start, minInc = Math.max(50, Math.round((top * 0.02) / 50) * 50);
  if (a.status !== "live" || now > a.end) return "Auksion tugagan.";
  if (!bid.verified) return "Faqat tasdiqlangan xaridorlar taklif bera oladi.";
  if (bid.bidder === a.owner) return "Sotuvchi o‘z auksioniga taklif bera olmaydi (shill bidding).";
  if (!(bid.amount >= top + minInc)) return `Taklif kamida ${fmt(top + minInc)} so‘m/kg bo‘lishi kerak (minimal qadam ${fmt(minInc)}).`;
  if (bid.amount > (a.marketRef || a.start) * 3) return "Taklif bozor narxidan 3 baravar yuqori — shubhali, moderatsiyaga yuborildi.";
  if (a.bids.filter((b) => b.bidder === bid.bidder && now - b.t < 60e3).length >= bidsPerMin) return `Daqiqasiga ${bidsPerMin} tadan ortiq taklif mumkin emas.`;
  if (a.bids[0]?.bidder === bid.bidder) return "Siz allaqachon eng yuqori taklif egasisiz.";
  return null;
}
