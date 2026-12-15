import { productById } from "@/data/products";
import { vehicles, FUEL_PRICE, type Vehicle } from "@/data/market";

export type Transport = { vehicle: Pick<Vehicle, "name" | "cold"> & Partial<Vehicle>; trips: number; km: number; fuel: number; cost: number; hours: number };

/** Eng arzon mos transport: sig‘im yetadi, tez buziladigan mahsulot 150 km dan uzoqqa — refrijerator */
export function transportCost(kg: number, km: number, productId: string): Transport {
  const p = productById(productId), cold = !!p?.cold && km > 150;
  const v = vehicles.filter((x) => x.cap >= kg && (!cold || x.cold)).sort((a, b) => a.perKm - b.perKm)[0] ?? vehicles[vehicles.length - 1];
  const trips = Math.ceil(kg / v.cap), fuel = ((km * v.l100) / 100) * FUEL_PRICE;
  return { vehicle: v, trips, km, fuel: Math.round(fuel * trips), cost: Math.round(((km * v.perKm + fuel) * trips) / 1000) * 1000, hours: Math.round((km / 55) * 10) / 10 };
}

export type VehicleOption = { vh: Vehicle; trips: number; fill: number; fuel: number; cost: number; perKg: number; ok: boolean };

/** Barcha transport turlarini solishtirish (logistika sahifasi) */
export function vehicleOptions(kg: number, km: number, productId: string) {
  const p = productById(productId), needCold = !!p?.cold && km >= 150;
  const opts: VehicleOption[] = vehicles.map((vh) => {
    const trips = Math.max(1, Math.ceil(kg / vh.cap)), fuel = Math.round(((km * vh.l100) / 100) * FUEL_PRICE * trips);
    const cost = Math.round(((km * vh.perKm) * trips + fuel) / 1000) * 1000;
    return { vh, trips, fill: (kg / (vh.cap * trips)) * 100, fuel, cost, perKg: cost / kg, ok: !needCold || vh.cold };
  });
  const rec = opts.filter((o) => o.ok).sort((a, b) => a.cost - b.cost)[0] ?? opts[0];
  return { opts, rec, needCold };
}
