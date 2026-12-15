"use client";
import { useState } from "react";
import { DemoPill, Field, PageHeader, ProductSelect, Seg, Skeleton, Bar, Kpi } from "@/components/ui";
import { LineChart } from "@/components/charts";
import { MarketLive } from "@/components/MarketLive";
import type { Forecast } from "@/lib/engine/forecast";
import { useApi } from "@/lib/useApi";
import { fmt } from "@/lib/format";
import { Icon } from "@/components/Icon";

const MONTHS = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];

export function ForecastView() {
  const [product, setProduct] = useState("tomato");
  const [h, setH] = useState(30);
  const { data: f, loading } = useApi<Forecast>(`/api/forecast?product=${product}&h=${h}&history=${Math.max(90, h * 3)}`);

  return (
    <>
      <PageHeader kicker="AI narx bashorati" title="Narx prognozi">
        Model: log-narx bo‘yicha regressiya (mavsumiylik Fourier, trend/inflyatsiya, bayram talabi) + joriy bozor og‘ishi. Aniqlik oxirgi 60 kunda orqaga test (backtest) bilan o‘lchanadi.
      </PageHeader>
      <MarketLive mode="history" />
      <div className="kicker" style={{ margin: "6px 0 8px" }}>Model prognozi · <DemoPill>DEMO tarix · 2 yil</DemoPill></div>
      <div className="card">
        <div className="row">
          <Field label="Mahsulot"><ProductSelect value={product} onChange={(e) => setProduct(e.target.value)} /></Field>
          <Seg value={h} onChange={setH} options={[[1, "24 soat"], [7, "7 kun"], [14, "14 kun"], [30, "30 kun"], [90, "90 kun"]]} />
        </div>
      </div>
      {loading || !f ? (
        <div style={{ marginTop: 14 }}><Skeleton h={300} /></div>
      ) : !f.ok ? (
        <div className="callout warn" style={{ marginTop: 14 }}>{f.reason}</div>
      ) : (
        <>
          <div className="grid g4" style={{ marginTop: 14 }}>
            <Kpi label="Bugun" value={fmt(f.now)} sub="so‘m/kg (ulgurji)" />
            <Kpi
              hl
              label={`Prognoz (${h < 2 ? "24 soat" : h + " kun"})`}
              value={fmt(f.end.v)}
              sub={<span className={f.end.v >= f.now ? "up" : "down"}><Icon name={f.end.v >= f.now ? "caretUp" : "caretDown"} size={14} /> {Math.abs((f.end.v / f.now - 1) * 100).toFixed(1)}%</span>}
            />
            <Kpi label="80% oraliq" value={`${fmt(f.end.lo)}–${fmt(f.end.hi)}`} sub="so‘m/kg" />
            <Kpi label="Backtest MAPE" value={`${f.mape.toFixed(1)}%`} sub={`oddiy usul: ${f.naive.toFixed(1)}%`} />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <div className="chart">
              <LineChart
                now={f.hist[f.hist.length - 1].t}
                band={f.fc}
                xlabels={f.hist.filter((_, i) => i % 30 === 0).map((p) => [p.t, MONTHS[new Date(p.t).getMonth()]] as [number, string])}
                series={[
                  { data: f.hist, color: "var(--accent)", area: true },
                  { data: f.fc, color: "var(--gold)", dash: true, endDot: true },
                ]}
              />
            </div>
            <div className="legend">
              <span><i style={{ background: "var(--accent)" }} />Tarix</span>
              <span><i style={{ background: "var(--gold)" }} />Prognoz</span>
              <span><i style={{ background: "var(--gold)", opacity: 0.3 }} />80% ishonch oralig‘i</span>
            </div>
          </div>
          <div className="grid g2" style={{ marginTop: 14 }}>
            <div className="card">
              <h3>Omillar ta’siri</h3>
              {f.factors.map(([n, v]) => (
                <div key={n} style={{ margin: "10px 0" }}>
                  <div className="ch small"><span>{n}</span><b className={`mono ${v >= 0 ? "up" : "down"}`}>{v >= 0 ? "+" : ""}{v.toFixed(1)}%</b></div>
                  <Bar pct={Math.abs(v) * 6} bad={v < 0} />
                </div>
              ))}
              <p className="note">Ob-havo, hosildorlik, import/eksport ma’lumotlari ulanganda modelga qo‘shimcha omil sifatida kiradi.</p>
            </div>
            <div className="card">
              <h3>Model haqida</h3>
              <dl className="small" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 14px" }}>
                <dt className="muted">Kuzatuvlar</dt><dd className="mono">{f.n} kun</dd>
                <dt className="muted">Qoldiq σ (log)</dt><dd className="mono">{f.sigma.toFixed(3)}</dd>
                <dt className="muted">Backtest oynasi</dt><dd className="mono">60 kun</dd>
                <dt className="muted">Hisoblash joyi</dt><dd>Next.js server (Route Handler)</dd>
              </dl>
            </div>
          </div>
        </>
      )}
    </>
  );
}
