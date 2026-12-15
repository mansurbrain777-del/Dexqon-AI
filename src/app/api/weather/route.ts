import { regions } from "@/data/regions";
import { fail, ok } from "@/server/http";

type Cached = { at: number; data: unknown };
const cache = new Map<string, Cached>();

/** GET /api/weather?region=NV — Open-Meteo (haqiqiy) + 30 daqiqalik server keshi; tarmoq bo‘lmasa eski kesh */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("region") ?? "NV";
  const r = regions.find((x) => x.code === code);
  if (!r) return fail("Noma’lum hudud");
  const hit = cache.get(code);
  if (hit && Date.now() - hit.at < 30 * 60e3) return ok({ live: true, at: hit.at, ...(hit.data as object) });
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,et0_fao_evapotranspiration&timezone=Asia%2FTashkent&forecast_days=7`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(code, { at: Date.now(), data });
    return ok({ live: true, at: Date.now(), ...data });
  } catch (e) {
    if (hit) return ok({ live: false, stale: true, at: hit.at, ...(hit.data as object) });
    return ok({ live: false, error: (e as Error).message, ...demoWeather() });
  }
}

/** Tarmoq yo‘q bo‘lsa — namoyish uchun deterministik ob-havo */
function demoWeather() {
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() + i * 864e5).toISOString().slice(0, 10));
  const mx = [9, 7, 4, 2, 5, 8, 10], mn = [1, -1, -3, -2, 0, 2, 3];
  return {
    demo: true,
    current: { temperature_2m: 6, relative_humidity_2m: 62, wind_speed_10m: 11, weather_code: 2, precipitation: 0 },
    daily: {
      time: days, weather_code: [2, 3, 61, 71, 3, 1, 0], temperature_2m_max: mx, temperature_2m_min: mn,
      precipitation_probability_max: [10, 30, 70, 60, 20, 5, 0], precipitation_sum: [0, 0.4, 6.2, 3.1, 0.2, 0, 0],
      wind_speed_10m_max: [14, 18, 25, 22, 12, 9, 8], et0_fao_evapotranspiration: [1.1, 0.9, 0.5, 0.4, 0.8, 1.2, 1.3],
    },
  };
}
