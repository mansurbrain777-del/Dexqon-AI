"use client";
import { useEffect, useState } from "react";
import { Field, GradeSelect, PageHeader, ProductSelect, RegionSelect, Skeleton, Kpi } from "@/components/ui";
import { BarChart } from "@/components/charts";
import type { SellOption } from "@/lib/engine/sell";
import { api } from "@/lib/api";
import { downloadCsv } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

export function Calculator() {
  const [f, setF] = useState({ product: "tomato", kg: 2000, region: "NV", grade: "B", cost: 2500 });
  const [rows, setRows] = useState<SellOption[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.type === "number" ? Number(e.target.value) : e.target.value });

  useEffect(() => {
    const t = setTimeout(async () => {
      const r = await api<SellOption[]>("/api/sell", { body: f });
      if (r.ok) {
        setRows(r.data);
        setErr(null);
      } else setErr(r.error);
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  const best = rows?.[0];
  const exportCsv = () =>
    rows &&
    downloadCsv("kalkulyator.csv", [
      ["Variant", "Hudud", "Narx", "Tushum", "Transport", "Qadoq", "Komissiya", "Tannarx", "Xarajat", "Sof foyda", "Xavf"],
      ...rows.map((o) => [o.name, rname(o.region), o.price, Math.round(o.revenue), o.costs.transport, o.costs.pack, Math.round(o.costs.commission), o.costs.production, Math.round(o.total), Math.round(o.net), o.risk]),
    ]);

  return (
    <>
      <PageHeader demo="DEMO narxlar" kicker="Smart Profit Calculator" title="Daromad kalkulyatori" actions={rows && <button className="btn" onClick={exportCsv}>CSV / Excel</button>}>
        Sof foyda = umumiy tushum − barcha xarajatlar (tannarx, transport, yoqilg‘i, qadoqlash, komissiya, yo‘qotish).
      </PageHeader>
      <div className="card">
        <div className="form">
          <Field label="Mahsulot"><ProductSelect value={f.product} onChange={set("product")} /></Field>
          <Field label="Miqdor, kg"><input type="number" min={10} value={f.kg} onChange={set("kg")} /></Field>
          <Field label="Hudud (siz)"><RegionSelect value={f.region} onChange={set("region")} /></Field>
          <Field label="Sifat"><GradeSelect value={f.grade} onChange={set("grade")} /></Field>
          <Field label="Tannarx, so‘m/kg"><input type="number" min={0} value={f.cost} onChange={set("cost")} /></Field>
        </div>
        {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
      </div>
      {!rows ? (
        <div style={{ marginTop: 14 }}><Skeleton h={240} /></div>
      ) : !best ? (
        <div className="empty" style={{ marginTop: 14 }}>Mos variant topilmadi.</div>
      ) : (
        <>
          <div className="grid g4" style={{ marginTop: 14 }}>
            <Kpi hl label="Eng foydali" value={<span style={{ fontSize: 18 }}>{best.name}</span>} sub={rname(best.region)} />
            <Kpi label="Tushum" value={fmt(best.revenue)} sub="so‘m" />
            <Kpi label="Xarajat" value={fmt(best.total)} sub="so‘m" />
            <Kpi label="Sof foyda" value={<span className={best.net >= 0 ? "up" : "down"}>{fmt(best.net)}</span>} sub={`${fmt(best.netPerKg)} so‘m/kg`} />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Sotish variantlarini solishtirish</h3>
            <div className="tw">
              <table>
                <thead>
                  <tr><th>Variant</th><th>Hudud</th><th className="r">Narx</th><th className="r">Masofa</th><th className="r">Tushum</th><th className="r">Xarajat</th><th className="r">Sof foyda</th><th className="r">so‘m/kg</th><th>To‘lov</th><th>Xavf</th></tr>
                </thead>
                <tbody>
                  {rows.map((o, i) => (
                    <tr key={o.name + i} className={i === 0 ? "best" : ""}>
                      <td>{o.name}{o.partial && <span className="pill info" style={{ marginLeft: 6 }}>qisman</span>}</td>
                      <td>{rname(o.region)}</td>
                      <td className="r">{fmt(o.price)}</td>
                      <td className="r">{fmt(o.km)} km</td>
                      <td className="r">{fmt(o.revenue)}</td>
                      <td className="r">{fmt(o.total)}</td>
                      <td className={`r ${o.net >= 0 ? "up" : "down"}`}>{fmt(o.net)}</td>
                      <td className="r">{fmt(o.netPerKg)}</td>
                      <td>{o.payDays ? `${o.payDays} kun` : "Darhol"}</td>
                      <td><span className={`pill ${o.risk === "past" ? "ok" : o.risk === "o‘rta" ? "warn" : "bad"}`}>{o.risk}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Xarajat tarkibi (eng yaxshi variant)</h3>
            <div className="chart">
              <BarChart
                items={[
                  { label: "Tannarx", v: best.costs.production, color: "var(--muted)" },
                  { label: "Transport", v: best.costs.transport, color: "var(--info)" },
                  { label: "Qadoq", v: best.costs.pack, color: "var(--gold)" },
                  { label: "Komissiya", v: best.costs.commission, color: "var(--warn)" },
                  { label: "Yo‘qotish", v: best.costs.loss, color: "var(--bad)" },
                  { label: "Qoldiq", v: best.costs.remainder ?? 0, color: "var(--accent2)" },
                ]}
              />
            </div>
            {best.partial && <p className="note">«Qoldiq» — xaridor olmagan {fmt(best.restKg)} kg «{best.restVia}» orqali sotilishi xarajati.</p>}
          </div>
        </>
      )}
    </>
  );
}
