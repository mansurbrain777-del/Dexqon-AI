import { regions } from "@/data/regions";
import { DEMO_DATE, STALE_HOURS } from "@/data/market";

export const fmt = (n: number | null | undefined) =>
  typeof n === "number" && Number.isFinite(n) ? Math.round(n).toLocaleString("ru-RU") : "—";
export const som = (n: number | null | undefined, unit = "") => `${fmt(n)} so‘m${unit}`;
export const rname = (code: string) => regions.find((r) => r.code === code || r.name === code)?.name ?? code;

/** Demo rejimida «hozir» = DEMO_DATE + server ishga tushgandan beri o‘tgan vaqt */
const BOOT = Date.now();
export const demoNow = () => DEMO_DATE.getTime() + (Date.now() - BOOT);

export function ago(iso: string, now = demoNow()) {
  const h = (now - new Date(iso).getTime()) / 36e5;
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} daq oldin`;
  if (h < 48) return `${Math.round(h)} soat oldin`;
  return `${Math.round(h / 24)} kun oldin`;
}
export const isStale = (updated: string, now = demoNow()) => (now - new Date(updated).getTime()) / 36e5 > STALE_HOURS;

export const dateUz = (d: string | number | Date) =>
  new Date(d).toLocaleDateString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" });
