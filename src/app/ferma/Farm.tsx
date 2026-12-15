"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bar, Field, Kpi, PageHeader, ProductSelect, Skeleton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { LineChart } from "@/components/charts";
import { useToast } from "@/components/toast";
import { productById } from "@/data/products";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { rng } from "@/lib/rng";
import { fmt } from "@/lib/format";

type Farm = { name: string; crop: string; area: number; planted: string; harvest: string; irrigation: string; stage: number; yieldT: number; soil: number; temp: number };
const STAGES = ["Ekish", "Unib chiqish", "O‘sish", "Gullash", "Hosil"];

/** Dala «raqamli egizagi»: bosqichga qarab o‘simliklar balandligi va mevalar, namlikka qarab tuproq rangi */
function FieldTwin({ f }: { f: Farm }) {
  const h = 6 + f.stage * 5;
  const soil = `color-mix(in srgb, #4a3220 ${Math.round(Math.min(100, Math.max(0, f.soil)))}%, #a07a4f)`;
  return (
    <svg viewBox="0 0 400 200" role="img" aria-label="Dala modeli" style={{ width: "100%", borderRadius: 14, background: "linear-gradient(#bfe0d3,#e8f3ec)" }}>
      <circle cx="350" cy="38" r="18" fill="#F4C95D" opacity={f.temp > 5 ? 1 : 0.4} />
      <path d="M0 110 L400 90 L400 200 L0 200z" fill={soil} />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 12 }, (_, k) => {
          const x = 20 + k * 32 + r * 4, y = 120 + r * 14;
          return (
            <g key={`${r}-${k}`}>
              <path d={`M${x} ${y} q-4 ${-h / 2} 0 ${-h}`} stroke="#3f7f3a" strokeWidth="2" fill="none" />
              {f.stage >= 1 && <ellipse cx={x - 3} cy={y - h * 0.6} rx="4" ry="2.2" fill="#4f9a3c" />}
              {f.stage >= 2 && <ellipse cx={x + 3} cy={y - h * 0.8} rx="4" ry="2.2" fill="#5fae4a" />}
              {f.stage === 3 && <circle cx={x} cy={y - h} r="2" fill="#F4C95D" />}
              {f.stage === 4 && <circle cx={x + 2} cy={y - h * 0.7} r="2.6" fill="#d8402e" />}
            </g>
          );
        }),
      )}
      {f.irrigation.toLowerCase().includes("tomchi") && <path d="M0 160 L400 142" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="4 6" />}
    </svg>
  );
}

export function Farm({ user }: { user: Session | null }) {
  const toast = useToast();
  const isFarmer = user?.role === "farmer";
  const { data, loading, setData } = useApi<Farm>(isFarmer ? "/api/farm" : null);
  const [f, setF] = useState<Farm | null>(null);
  const [iot, setIot] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (data) setF(data); }, [data]);
  useEffect(() => {
    if (!iot) return;
    const t = setInterval(() => setTick((x) => x + 1), 2000);
    return () => clearInterval(t);
  }, [iot]);

  // Sensor tarixi (oxirgi 48 soat) — MQTT simulyatsiyasi
  const sensors = useMemo(() => {
    if (!f) return null;
    const r = rng(42 + tick), now = Date.now(), soil: { t: number; v: number }[] = [], temp: { t: number; v: number }[] = [];
    for (let i = 48; i >= 0; i--) {
      const t = now - i * 3600e3, hr = new Date(t).getHours();
      soil.push({ t, v: Math.max(5, f.soil + Math.sin(i / 6) * 6 + (r() - 0.5) * 3) });
      temp.push({ t, v: f.temp + Math.sin(((hr - 9) / 24) * Math.PI * 2) * 6 + (r() - 0.5) * 1.5 });
    }
    return { soil, temp };
  }, [f, tick]);

  if (!isFarmer)
    return (
      <>
        <PageHeader demo="DEMO sensorlar" kicker="Smart Farm Digital Twin" title="Aqlli ferma">Xo‘jaligingizning raqamli modeli: ekin bosqichi, sug‘orish, tuproq namligi va hosildorlik.</PageHeader>
        <div className="empty">Bu bo‘lim dehqonlar uchun. <Link href="/kirish?next=/ferma">dehqon@demo.uz bilan kiring</Link>.</div>
      </>
    );
  if (loading || !f || !sensors) return <Skeleton h={400} />;

  const farm = f;
  const p = productById(farm.crop);
  const daysTotal = Math.max(1, (new Date(farm.harvest).getTime() - new Date(farm.planted).getTime()) / 864e5);
  const daysLeft = Math.round((new Date(farm.harvest).getTime() - Date.now()) / 864e5);
  const progress = Math.min(100, Math.max(0, ((daysTotal - Math.max(0, daysLeft)) / daysTotal) * 100));
  const lastSoil = sensors.soil[sensors.soil.length - 1].v;
  const reminders: [string, string, string][] = [];
  if (lastSoil < 35) reminders.push(["warn", "drop", `Tuproq namligi ${lastSoil.toFixed(0)}% — bugun sug‘orish tavsiya etiladi (~${Math.round((40 - lastSoil) * farm.area * 10)} m³).`]);
  if (daysLeft <= 7 && daysLeft >= 0) reminders.push(["", "calc", `Hosilga ${daysLeft} kun qoldi — xaridor toping va transportni oldindan band qiling.`]);
  if (daysLeft < 0) reminders.push(["bad", "alert", `Hosil sanasi ${-daysLeft} kun o‘tib ketdi — yig‘imni kechiktirmang, sifat pasayadi.`]);
  if (farm.temp < 5) reminders.push(["bad", "snowflake", "Harorat past — issiqxona isitishini tekshiring."]);
  reminders.push(["", "forecast", `Taxminiy hosil: ${fmt(farm.yieldT * farm.area)} t. Narx prognozini ko‘rib sotish vaqtini tanlang.`]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await api<Farm>("/api/farm", { method: "PUT", body: farm });
    if (r.ok) { setData(r.data); toast("Dala pasporti saqlandi"); } else toast(r.error, "bad");
  }
  const set = (k: keyof Farm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...farm, [k]: e.target.type === "number" ? +e.target.value : e.target.value });

  return (
    <>
      <PageHeader demo="DEMO sensorlar" kicker="Smart Farm Digital Twin" title="Aqlli ferma"
        actions={<button className={`pill ${iot ? "ok" : "warn"}`} style={{ cursor: "pointer" }} onClick={() => setIot(!iot)}><i className="dot" />{iot ? "MQTT simulyatsiya yoqilgan" : "IoT sensor ulanmagan — yoqish"}</button>}>
        Xo‘jaligingizning raqamli modeli: ekin bosqichi, sug‘orish, tuproq namligi va hosildorlik. IoT sensor bo‘lmasa, ma’lumot qo‘lda kiritiladi.
      </PageHeader>
      <div className="grid g4">
        <Kpi hl label={<><ProductIcon id={farm.crop} size={16} /> Ekin</>} value={p?.name ?? farm.crop} sub={`${farm.area} ga · ${STAGES[farm.stage]}`} />
        <Kpi label={<><Icon name="drop" size={14} /> Tuproq namligi</>} value={`${lastSoil.toFixed(0)}%`} sub={lastSoil < 35 ? "past — sug‘orish kerak" : "me’yorda"} />
        <Kpi label={<><Icon name="thermo" size={14} /> Harorat</>} value={`${sensors.temp[sensors.temp.length - 1].v.toFixed(1)}°C`} sub="issiqxona ichida" />
        <Kpi label={<><Icon name="calc" size={14} /> Hosilgacha</>} value={daysLeft >= 0 ? `${daysLeft} kun` : "o‘tdi"} sub={`kutilgan ${fmt(farm.yieldT * farm.area)} t`} />
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <div className="ch"><h3>{farm.name} — raqamli model</h3><span className="pill">{STAGES[farm.stage]}</span></div>
          <FieldTwin f={farm} />
          <div style={{ marginTop: 12 }}>
            <div className="ch small"><span>Mavsum jarayoni</span><b className="mono">{progress.toFixed(0)}%</b></div>
            <Bar pct={progress} />
          </div>
          <div className="steps" style={{ marginTop: 12 }}>
            {STAGES.map((s, i) => (
              <span key={s} className={`${i <= farm.stage ? "done" : ""} ${i === farm.stage ? "now" : ""}`} style={{ cursor: "pointer" }} onClick={() => setF({ ...farm, stage: i })}>{s}</span>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Dala pasporti</h3>
          <form onSubmit={save} className="form" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 10 }}>
            <Field label="Nomi"><input value={farm.name} onChange={set("name")} /></Field>
            <Field label="Ekin"><ProductSelect value={farm.crop} onChange={set("crop")} /></Field>
            <Field label="Maydon, ga"><input type="number" step="0.1" min={0.1} value={farm.area} onChange={set("area")} /></Field>
            <Field label="Sug‘orish">
              <select value={farm.irrigation} onChange={set("irrigation")}><option>Tomchilatib</option><option>Ariq</option><option>Yomg‘irlatib</option></select>
            </Field>
            <Field label="Ekilgan sana"><input type="date" value={farm.planted} onChange={set("planted")} /></Field>
            <Field label="Hosil sanasi"><input type="date" value={farm.harvest} onChange={set("harvest")} /></Field>
            <Field label="Hosildorlik, t/ga"><input type="number" step="0.1" min={0} value={farm.yieldT} onChange={set("yieldT")} /></Field>
            <Field label="Tuproq namligi, %"><input type="number" min={0} max={100} value={farm.soil} onChange={set("soil")} /></Field>
            <Field label="Harorat, °C"><input type="number" value={farm.temp} onChange={set("temp")} /></Field>
            <div className="row" style={{ alignItems: "flex-end" }}><button className="btn primary">Saqlash</button></div>
          </form>
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>Sensor ko‘rsatkichlari (48 soat)</h3>
          <div className="chart">
            <LineChart h={240} yfmt={(v) => v.toFixed(0)}
              series={[{ data: sensors.soil, color: "var(--info)", area: true, endDot: true }, { data: sensors.temp, color: "var(--gold)", endDot: true }]} />
          </div>
          <div className="legend"><span><i style={{ background: "var(--info)" }} />Tuproq namligi, %</span><span><i style={{ background: "var(--gold)" }} />Harorat, °C</span></div>
          <p className="note">Server arxitekturasi: MQTT broker → <code>farm/&#123;id&#125;/sensors</code> → Next.js API → ma’lumotlar bazasi.</p>
        </div>
        <div className="card">
          <h3>Eslatmalar</h3>
          {reminders.map(([k, ic, t], i) => (
            <div key={i} className={`callout ${k}`} style={{ marginBottom: 8, display: "flex", gap: 10, alignItems: "flex-start" }}><Icon name={ic} />{t}</div>
          ))}
          <div className="row" style={{ marginTop: 10 }}>
            <Link className="btn sm" href="/ob-havo">Ob-havo</Link>
            <Link className="btn sm" href="/prognoz">Narx prognozi</Link>
            <Link className="btn sm" href="/xaridorlar">Xaridor topish</Link>
          </div>
        </div>
      </div>
    </>
  );
}
