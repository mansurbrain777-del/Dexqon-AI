import { regions } from "@/data/regions";

type LatLon = { lat: number; lon: number };
export function haversine(a: LatLon, b: LatLon) {
  const R = 6371, t = (x: number) => (x * Math.PI) / 180;
  const dLat = t(b.lat - a.lat), dLon = t(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** Yo‘l masofasi ≈ to‘g‘ri chiziq × 1.28; bir hudud ichida 25 km */
export function roadKm(a: string, b: string) {
  if (a === b) return 25;
  const ra = regions.find((r) => r.code === a), rb = regions.find((r) => r.code === b);
  if (!ra || !rb) return 300;
  return Math.round(haversine(ra, rb) * 1.28);
}
