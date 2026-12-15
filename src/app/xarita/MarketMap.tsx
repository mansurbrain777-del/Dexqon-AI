"use client";
import { useState } from "react";
import { DemoPill, Field, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { regions } from "@/data/regions";
import { POI_TYPES } from "@/data/market";
import type { Poi } from "@/data/seed";
import { roadKm } from "@/lib/geo";
import { transportCost } from "@/lib/engine/transport";
import { useApi } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

type MapData = {
  regions: { code: string; price: number | null; derived: boolean; demand: number; buyers: { id: string; name: string; kg: number; price: number }[] }[];
  poi: Poi[];
};

const dl = { display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 12px", marginTop: 12 } as const;

export function MarketMap() {
  const [product, setProduct] = useState("tomato");
  const [home, setHome] = useState("NV");
  const [kg, setKg] = useState(1000);
  const [cost, setCost] = useState(2500);
  const [mode, setMode] = useState<"price" | "demand">("price");
  const [sel, setSel] = useState("SA");
  const [poiSel, setPoiSel] = useState<Poi | null>(null);
  const { data, loading } = useApi<MapData>(`/api/map?product=${product}`);

  const vals = (data?.regions ?? []).map((r) => (mode === "price" ? r.price ?? 0 : r.demand));
  const lo = vals.length ? Math.min(...vals) : 0, hi = vals.length ? Math.max(...vals) : 1;
  const color = (v: number) => `color-mix(in srgb, #B8F34A ${Math.round((hi > lo ? (v - lo) / (hi - lo) : 0.5) * 100)}%, #0f3b2a)`;
  const r = data?.regions.find((x) => x.code === sel);
  const km = roadKm(home, sel), tr = transportCost(kg, km, product);
  const net = r?.price != null ? kg * (r.price - cost) - tr.cost : null;

  return (
    <>
      <PageHeader demo="DEMO narxlar" kicker="Interaktiv bozor xaritasi" title="Bozor xaritasi" actions={<DemoPill>Demo nuqtalar</DemoPill>}>
        14 ta hudud, narx va talab issiqlik xaritasi. Hudud yoki nuqtani bosing — narx, masofa, transport, xaridorlar va sof foyda chiqadi.
      </PageHeader>
      <div className="card">
        <div className="form">
          <Field label="Mahsulot"><ProductSelect value={product} onChange={(e) => setProduct(e.target.value)} /></Field>
          <Field label="Mening hududim"><RegionSelect value={home} onChange={(e) => setHome(e.target.value)} /></Field>
          <Field label="Miqdor, kg"><input type="number" value={kg} min={10} onChange={(e) => setKg(Number(e.target.value))} /></Field>
          <Field label="Tannarx, so‘m/kg"><input type="number" value={cost} min={0} onChange={(e) => setCost(Number(e.target.value))} /></Field>
          <Field label="Ko‘rinish">
            <select value={mode} onChange={(e) => setMode(e.target.value as "price" | "demand")}>
              <option value="price">Ulgurji narx</option>
              <option value="demand">Xaridor talabi</option>
            </select>
          </Field>
        </div>
      </div>
      <div className="grid g3" style={{ marginTop: 14 }}>
        <div className="card span2 map">
          {loading || !data ? <Skeleton h={420} /> : (
            <svg viewBox="0 0 760 515" role="img" aria-label="O‘zbekiston xaritasi">
              {regions.map((g) => {
                const d = data.regions.find((x) => x.code === g.code)!;
                return (
                  <path key={g.code} d={g.path} className={`reg ${sel === g.code ? "sel" : ""}`} fill={color(mode === "price" ? d.price ?? 0 : d.demand)}
                    onClick={() => { setSel(g.code); setPoiSel(null); }}>
                    <title>{`${g.name}: ${mode === "price" ? fmt(d.price) + " so‘m/kg" : fmt(d.demand) + " kg talab"}`}</title>
                  </path>
                );
              })}
              {data.poi.map((p) => (
                <g key={p.id} className="poi" onClick={() => { setPoiSel(p); setSel(p.region); }}>
                  <circle cx={p.x} cy={p.y} r={poiSel?.id === p.id ? 6 : 4} fill={POI_TYPES[p.type].color} stroke="#07110D" strokeWidth={1.2} />
                </g>
              ))}
              {regions.filter((g) => g.code !== "TK").map((g) => (
                <text key={g.code} x={g.point[0]} y={g.point[1] - 8} textAnchor="middle" style={{ fill: "#F8FAFC", font: "600 10px var(--body)", pointerEvents: "none" }}>{g.name}</text>
              ))}
            </svg>
          )}
          <div className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
            <div className="scale">
              <span>{fmt(lo)}{mode === "demand" && " kg"}</span>
              <i style={{ background: "linear-gradient(90deg,#0f3b2a,#B8F34A)" }} />
              <span>{fmt(hi)}{mode === "demand" && " kg"}</span>
            </div>
            <div className="legend" style={{ marginTop: 0 }}>
              {Object.values(POI_TYPES).map((t) => (
                <span key={t.name}><i style={{ background: t.color, width: 8, height: 8, borderRadius: 4 }} />{t.name}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          {poiSel ? (
            <>
              <div className="kicker">{POI_TYPES[poiSel.type].name}</div>
              <h2>{poiSel.name}</h2>
              <dl className="small" style={dl}>
                <dt className="muted">Narx (hudud)</dt><dd className="mono">{fmt(r?.price)} so‘m/kg</dd>
                <dt className="muted">Masofa</dt><dd className="mono">{fmt(km)} km · ~{tr.hours} soat</dd>
                <dt className="muted">Transport</dt><dd className="mono">{fmt(tr.cost)} so‘m</dd>
                <dt className="muted">Talab / taklif</dt><dd className="mono">{fmt(poiSel.demand)} / {fmt(poiSel.supply)} kg</dd>
              </dl>
              <button className="btn sm" style={{ marginTop: 12 }} onClick={() => setPoiSel(null)}>← {rname(poiSel.region)}</button>
            </>
          ) : r ? (
            <>
              <div className="kicker">Hudud</div>
              <h2>{rname(sel)}</h2>
              <dl className="small" style={dl}>
                <dt className="muted">Ulgurji narx</dt>
                <dd className="mono">{r.price ? `${fmt(r.price)} so‘m/kg` : "ma’lumot yo‘q"}{r.derived && <span className="muted"> (hisoblangan)</span>}</dd>
                <dt className="muted">Masofa ({rname(home)}dan)</dt><dd className="mono">{fmt(km)} km</dd>
                <dt className="muted">Transport</dt><dd className="mono">{fmt(tr.cost)} so‘m · {tr.vehicle.name}</dd>
                <dt className="muted">Sof foyda ({fmt(kg)} kg)</dt>
                <dd className={`mono ${net != null && net >= 0 ? "up" : "down"}`}>{net == null ? "—" : `${fmt(net)} so‘m`}</dd>
              </dl>
              <h3 style={{ marginTop: 14 }}>Xaridorlar</h3>
              {r.buyers.length ? (
                r.buyers.map((b) => (
                  <div key={b.id} className="row small" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line2)", padding: "6px 0" }}>
                    <span>{b.name}</span><span className="mono">{fmt(b.kg)} kg · {fmt(b.price)}</span>
                  </div>
                ))
              ) : (
                <p className="muted small">Bu hududda shu mahsulot uchun ochiq so‘rov yo‘q.</p>
              )}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
