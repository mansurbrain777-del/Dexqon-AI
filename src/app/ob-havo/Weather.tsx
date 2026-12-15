"use client";
import { useState } from "react";
import { Field, Kpi, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { LineChart } from "@/components/charts";
import { productById } from "@/data/products";
import { Icon } from "@/components/Icon";
import { WeatherIcon, wmoLabel } from "@/components/WeatherIcon";
import { useApi } from "@/lib/useApi";
import { rname } from "@/lib/format";

type W = {
  live: boolean; demo?: boolean; stale?: boolean; at: number; error?: string;
  current: { temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; precipitation: number };
  daily: {
    time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[];
    precipitation_sum: number[]; wind_speed_10m_max: number[]; et0_fao_evapotranspiration: number[];
  };
};
const DAYS = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];

function Head({ region, setRegion, crop, setCrop }: { region: string; setRegion: (v: string) => void; crop: string; setCrop: (v: string) => void }) {
  return (
    <>
      <PageHeader kicker="Smart Weather & Harvest AI" title="Ob-havo va hosil">
        Haqiqiy ob-havo (Open-Meteo API, serverda 30 daqiqa keshlanadi): harorat, yog‘in, shamol, namlik. Sovuq va issiq ogohlantirishlari, sug‘orish eslatmalari va hosil yig‘ish uchun qulay kunlar.
      </PageHeader>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row">
          <Field label="Hudud"><RegionSelect value={region} onChange={(e) => setRegion(e.target.value)} /></Field>
          <Field label="Ekin"><ProductSelect value={crop} onChange={(e) => setCrop(e.target.value)} /></Field>
        </div>
      </div>
    </>
  );
}

export function Weather() {
  const [region, setRegion] = useState("NV");
  const [crop, setCrop] = useState("tomato");
  const { data: w, loading, reload } = useApi<W>(`/api/weather?region=${region}`);
  const head = <Head region={region} setRegion={setRegion} crop={crop} setCrop={setCrop} />;

  if (loading && !w) return <>{head}<Skeleton h={320} /></>;
  if (!w?.daily) return <>{head}<div className="callout bad">Ob-havo yuklanmadi. <button className="btn sm" onClick={reload}>Qayta urinish</button></div></>;

  const d = w.daily;
  const p = productById(crop);
  const alerts: [string, string, string][] = [];
  d.time.forEach((t, i) => {
    const day = i ? DAYS[new Date(t).getDay()] : "Bugun";
    if (d.temperature_2m_min[i] <= 0) alerts.push(["bad", "snowflake", `${day}: sovuq ${Math.round(d.temperature_2m_min[i])}°C — issiqxonani yoping, ochiq maydondagi ekinlarni yoping.`]);
    if (d.temperature_2m_max[i] >= 38) alerts.push(["warn", "flame", `${day}: jazirama ${Math.round(d.temperature_2m_max[i])}°C — erta tongda sug‘oring.`]);
    if (d.wind_speed_10m_max[i] >= 40) alerts.push(["warn", "wind", `${day}: kuchli shamol ${Math.round(d.wind_speed_10m_max[i])} km/soat.`]);
    if (d.precipitation_sum[i] >= 10) alerts.push(["warn", "rain", `${day}: kuchli yog‘in ${d.precipitation_sum[i]} mm — hosil yig‘ishni kechiktiring.`]);
  });
  const good = d.time.map((_, i) => d.precipitation_probability_max[i] < 30 && d.temperature_2m_min[i] > 0 && d.wind_speed_10m_max[i] < 30);
  const irr = d.et0_fao_evapotranspiration.slice(0, 3).reduce((s, x) => s + x, 0) - d.precipitation_sum.slice(0, 3).reduce((s, x) => s + x, 0);
    const ts = (t: string) => new Date(t).getTime();

  return (
    <>
      {head}
      <div className="grid g4">
        <Kpi hl label={`Hozir · ${rname(region)}`} value={<span className="row" style={{ gap: 10, alignItems: "center" }}><WeatherIcon code={w.current.weather_code} size={38} />{Math.round(w.current.temperature_2m)}°C</span>} sub={wmoLabel(w.current.weather_code)} />
        <Kpi label="Namlik" value={`${w.current.relative_humidity_2m}%`} sub="havo" />
        <Kpi label="Shamol" value={`${Math.round(w.current.wind_speed_10m)} km/s`} sub="10 m balandlikda" />
        <Kpi label="Yig‘im uchun qulay kunlar" value={good.filter(Boolean).length} sub="7 kun ichida" />
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="ch">
          <h3>7 kunlik prognoz</h3>
          <span className={`pill ${w.live ? "ok" : "warn"}`}>{w.live ? "Manba: Open-Meteo · jonli" : w.demo ? "Tarmoq yo‘q — demo ma’lumot" : `Kesh · ${new Date(w.at).toLocaleString("uz-UZ")}`}</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(7,minmax(90px,1fr))", overflowX: "auto" }}>
          {d.time.map((t, i) => (
            <div key={t} className="card" style={{ textAlign: "center", padding: 12, ...(good[i] ? { borderColor: "var(--accent)" } : {}) }}>
              <b>{i ? DAYS[new Date(t).getDay()] : "Bugun"}</b>
              <div style={{ display: "flex", justifyContent: "center", margin: "6px 0" }}><WeatherIcon code={d.weather_code[i]} size={44} /></div>
              <div className="mono">{Math.round(d.temperature_2m_max[i])}° / {Math.round(d.temperature_2m_min[i])}°</div>
              <div className="small row" style={{ color: "var(--info)", gap: 3, justifyContent: "center", alignItems: "center" }}><Icon name="drop" size={12} filled />{d.precipitation_probability_max[i]}% · {d.precipitation_sum[i]} mm</div>
              <div className="small muted row" style={{ gap: 3, justifyContent: "center", alignItems: "center" }}><Icon name="wind" size={12} />{Math.round(d.wind_speed_10m_max[i])} km/s</div>
              {good[i] && <span className="pill ok" style={{ marginTop: 4 }}><Icon name="check" size={12} />Yig‘im</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>Ogohlantirishlar va tavsiyalar</h3>
          {alerts.length ? alerts.map(([k, ic, a], i) => <div key={i} className={`callout ${k}`} style={{ marginBottom: 8, display: "flex", gap: 10, alignItems: "flex-start" }}><Icon name={ic} />{a}</div>) : <div className="callout" style={{ display: "flex", gap: 10 }}><Icon name="checkCircle" />Xavfli ob-havo kutilmayapti.</div>}
          {irr > 3 && <div className="callout" style={{ marginTop: 8, display: "flex", gap: 10 }}><Icon name="drop" />Sug‘orish eslatmasi: keyingi 3 kunda ~{irr.toFixed(0)} mm suv yetishmaydi.</div>}
          {p?.cold && <p className="note">{p.name} tez buziladi: yig‘imni salqin kunlarga rejalang va refrijerator transport tanlang.</p>}
        </div>
        <div className="card">
          <h3>Harorat dinamikasi</h3>
          <div className="chart">
            <LineChart
              h={220}
              yfmt={(x) => `${x.toFixed(0)}°`}
              xlabels={d.time.map((t) => [ts(t), DAYS[new Date(t).getDay()]] as [number, string])}
              series={[
                { data: d.time.map((t, i) => ({ t: ts(t), v: d.temperature_2m_max[i] })), color: "var(--gold)", endDot: true },
                { data: d.time.map((t, i) => ({ t: ts(t), v: d.temperature_2m_min[i] })), color: "var(--info)", endDot: true },
              ]}
            />
          </div>
          <div className="legend"><span><i style={{ background: "var(--gold)" }} />Maksimum</span><span><i style={{ background: "var(--info)" }} />Minimum</span></div>
        </div>
      </div>
    </>
  );
}
