"use client";
import { useMemo, useState } from "react";
import { PageHeader, ProductSelect, Field, Seg, Skeleton, Bar, DemoPill } from "@/components/ui";
import { BarChart } from "@/components/charts";
import { TYPE_LABEL, type PriceType } from "@/data/market";
import type { PriceRow } from "@/data/seed";
import { regions } from "@/data/regions";
import { ago, fmt, rname } from "@/lib/format";
import { downloadCsv, useApi } from "@/lib/useApi";

type Row = PriceRow & { stale: boolean; method: string };

const GAP_PARTS: [string, number][] = [
  ["Transport va yoqilg‘i", 0.18],
  ["Saqlash, sovutish", 0.12],
  ["Yo‘qotish (isrof)", 0.14],
  ["Do‘kon xarajati (ijara, ish haqi)", 0.26],
  ["Soliq, to‘lov komissiyasi", 0.08],
  ["Vositachi va do‘kon foydasi", 0.22],
];

export function PricesView() {
  const [product, setProduct] = useState("tomato");
  const [type, setType] = useState<"" | PriceType>("");
  const [liveOnly, setLiveOnly] = useState(false);
  const { data, loading } = useApi<Row[]>(`/api/prices?product=${product}`);
  const { data: map } = useApi<{ regions: { code: string; price: number | null }[] }>(`/api/map?product=${product}`);

  const rows = useMemo(
    () => (data ?? []).filter((r) => (!type || r.type === type) && (!liveOnly || (r.verified && !r.stale))).sort((a, b) => a.price - b.price),
    [data, type, liveOnly],
  );
  const live = (data ?? []).filter((r) => r.verified && !r.stale);
  const wholesale = live.find((r) => r.type === "wholesale" && r.region === "NV")?.price ?? 0;
  const retail = Math.max(0, ...live.filter((r) => r.type === "retail").map((r) => r.price));
  const gap = retail - wholesale;

  const exportCsv = () =>
    downloadCsv(`narxlar-${product}.csv`, [
      ["Manba", "Hudud", "Turi", "Narx", "Oldingi", "Nav", "Yangilangan", "Ishonch", "Holat"],
      ...rows.map((r) => [r.place, rname(r.region), TYPE_LABEL[r.type], r.price, r.prev, r.grade, r.updated, r.reliability, r.stale ? "Eskirgan" : r.verified ? "Tasdiqlangan" : "Tasdiqlanmagan"]),
    ]);

  return (
    <>
      <PageHeader demo="DEMO narxlar" kicker="Global Price Intelligence" title="Jonli narxlar" actions={<button className="btn" onClick={exportCsv}>CSV</button>}>
        Har bir narxda manba, sana, ishonchlilik va holat ko‘rsatiladi. Tasdiqlanmagan yoki 72 soatdan eski narxlar jonli narx sifatida hisobga olinmaydi.
      </PageHeader>
      <div className="card">
        <div className="row">
          <Field label="Mahsulot"><ProductSelect value={product} onChange={(e) => setProduct(e.target.value)} /></Field>
          <Seg value={type} onChange={setType} options={[["", "Barchasi"], ["wholesale", "Ulgurji"], ["retail", "Chakana"], ["offer", "Taklif"], ["official", "Rasmiy"], ["export", "Eksport"]]} />
          <label className="row small" style={{ alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={liveOnly} onChange={(e) => setLiveOnly(e.target.checked)} /> Faqat jonli
          </label>
          <DemoPill>Demo manbalar</DemoPill>
        </div>
        <div className="tw" style={{ marginTop: 12 }}>
          {loading ? <Skeleton /> : (
            <table>
              <thead>
                <tr><th>Manba</th><th>Hudud</th><th>Turi</th><th className="r">Narx, so‘m/kg</th><th className="r">O‘zgarish</th><th>Nav</th><th>Yangilangan</th><th>Usul</th><th className="r">Ishonch</th><th>Holat</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const ch = (r.price / r.prev - 1) * 100;
                  return (
                    <tr key={r.id} className={r.stale || !r.verified ? "stale" : ""}>
                      <td>{r.place}</td>
                      <td>{rname(r.region)}</td>
                      <td>{TYPE_LABEL[r.type]}</td>
                      <td className="r">{fmt(r.price)}</td>
                      <td className={`r ${ch >= 0 ? "up" : "down"}`}>{ch >= 0 ? "+" : ""}{ch.toFixed(1)}%</td>
                      <td>{r.grade}</td>
                      <td>{ago(r.updated)}</td>
                      <td className="small muted">{r.method}</td>
                      <td className="r">{r.reliability}%</td>
                      <td>
                        {!r.verified ? <span className="pill warn">Tasdiqlanmagan</span> : r.stale ? <span className="pill bad">Eskirgan</span> : <span className="pill ok">Jonli</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>Ulgurji va chakana farqi nimadan iborat?</h3>
          <p className="muted small">
            Farqning hammasi vositachi foydasi emas. 1 kg uchun taxminiy tarkib (demo koeffitsientlar). Ulgurji {fmt(wholesale)} → chakana {fmt(retail)} so‘m: farq <b>{fmt(gap)} so‘m</b>.
          </p>
          <div style={{ marginTop: 10 }}>
            {GAP_PARTS.map(([n, k]) => (
              <div key={n} style={{ margin: "10px 0" }}>
                <div className="ch small"><span>{n}</span><b className="mono">{fmt(gap * k)} so‘m</b></div>
                <Bar pct={k * 300} />
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Hududlar bo‘yicha ulgurji narx</h3>
          <div className="chart">
            {map && <BarChart items={map.regions.map((r) => ({ label: regions.find((x) => x.code === r.code)!.name.slice(0, 4), v: r.price ?? 0 }))} />}
          </div>
          <p className="note">Bevosita narx bo‘lmagan hududlar Navoiy ulgurji narxidan hudud koeffitsienti bilan hisoblangan.</p>
        </div>
      </div>
    </>
  );
}
