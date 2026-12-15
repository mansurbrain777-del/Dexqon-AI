"use client";
import Link from "next/link";
import { useState } from "react";
import { MarketLive } from "@/components/MarketLive";
import { Bar, DemoPill, Kpi, PageHeader, Seg, Skeleton } from "@/components/ui";
import { BarChart } from "@/components/charts";
import { ProductIcon } from "@/components/ProductIcon";
import { Icon } from "@/components/Icon";
import { productIds, pname } from "@/data/products";
import type { Order } from "@/data/seed";
import { downloadCsv, useApi } from "@/lib/useApi";
import { dateUz, fmt, rname } from "@/lib/format";

type A = {
  months: { month: string; revenue: number; cost: number; transport: number; kg: number; net: number }[];
  byProduct: [string, number][];
  totals: { revenue: number; cost: number; net: number; kg: number; orders: number; directShare: number; savings: number; wasteKg: number };
  rows: Order[];
};
const MON = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];
const idByName = (n: string) => productIds.find((p) => pname(p) === n) ?? "";

export function Analytics({ personal }: { personal: boolean }) {
  const [period, setPeriod] = useState(6);
  const { data: a, loading } = useApi<A>(personal ? `/api/analytics?months=${period}` : null);
  const csv = () =>
    a &&
    downloadCsv(`analitika-${period}oy.csv`, [
      ["ID", "Sana", "Mahsulot", "kg", "Narx", "Tushum", "Tannarx", "Transport", "Xaridor", "Hudud", "Vositachisiz"],
      ...a.rows.map((o) => [o.id, o.date, pname(o.product), o.kg, o.price, o.revenue, o.cost, o.transport, o.buyer, rname(o.region), o.direct ? "ha" : "yo‘q"]),
    ]);

  return (
    <>
      <PageHeader
        kicker="Professional Analytics"
        title="Analitika"
        actions={
          <>
            {personal && <Seg value={period} onChange={setPeriod} options={[[1, "1 oy"], [3, "3 oy"], [6, "6 oy"], [12, "12 oy"]]} />}
            {personal && <button className="btn" onClick={csv}><Icon name="download" />CSV</button>}
            <button className="btn" onClick={() => window.print()}><Icon name="download" />PDF</button>
          </>
        }
      >
        Bozor narxlari (haqiqiy, korzinka.uz) va shaxsiy savdo ko‘rsatkichlaringiz: daromad, xarajat, vositachisiz savdodan tejamkorlik.
      </PageHeader>
      <MarketLive />
      <div className="ch" style={{ margin: "8px 0 10px" }}>
        <div><div className="kicker">Shaxsiy savdo</div><h2>Mening savdolarim <DemoPill>DEMO tarix</DemoPill></h2></div>
      </div>
      {!personal ? (
        <div className="callout">Shaxsiy savdo analitikasi dehqon, B2B va logistika hisoblari uchun. <Link href="/kirish?next=/analitika">Tizimga kiring</Link>.</div>
      ) : loading || !a ? <Skeleton h={400} /> : (
        <>
          <div className="grid g4">
            <Kpi hl label="Sof foyda" value={fmt(a.totals.net)} sub={`so‘m · ${period} oy`} />
            <Kpi label="Tushum" value={fmt(a.totals.revenue)} sub={`${a.totals.orders} ta buyurtma`} />
            <Kpi label="Sotilgan" value={`${fmt(a.totals.kg)} kg`} sub={`isrof ${fmt(a.totals.wasteKg)} kg`} />
            <Kpi label="Vositachisiz tejash" value={<span className="up">{fmt(a.totals.savings)}</span>} sub={`${(a.totals.directShare * 100).toFixed(0)}% savdo bevosita`} />
          </div>
          <div className="grid g3" style={{ marginTop: 14 }}>
            <div className="card span2">
              <h3>Oylik sof foyda</h3>
              <div className="chart">
                <BarChart items={a.months.map((m) => ({ label: MON[+m.month.slice(5) - 1], v: m.net, color: m.net >= 0 ? "var(--accent)" : "var(--bad)" }))} />
              </div>
              <div className="tw" style={{ marginTop: 10 }}>
                <table>
                  <thead><tr><th>Oy</th><th className="r">Tushum</th><th className="r">Tannarx</th><th className="r">Transport</th><th className="r">Sof foyda</th><th className="r">kg</th></tr></thead>
                  <tbody>
                    {a.months.map((m) => (
                      <tr key={m.month}>
                        <td>{MON[+m.month.slice(5) - 1]} {m.month.slice(0, 4)}</td>
                        <td className="r">{fmt(m.revenue)}</td><td className="r">{fmt(m.cost)}</td><td className="r">{fmt(m.transport)}</td>
                        <td className={`r ${m.net >= 0 ? "up" : "down"}`}>{fmt(m.net)}</td><td className="r">{fmt(m.kg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card">
              <h3>Mahsulotlar bo‘yicha tushum</h3>
              {!a.byProduct.length && <p className="muted small">Bu davrda savdo yo‘q.</p>}
              {a.byProduct.map(([n, v]) => (
                <div key={n} style={{ margin: "12px 0" }}>
                  <div className="ch small"><span className="row" style={{ gap: 6, alignItems: "center" }}><ProductIcon id={idByName(n)} size={18} />{n}</span><b className="mono">{fmt(v)}</b></div>
                  <Bar pct={(v / (a.byProduct[0]?.[1] || 1)) * 100} />
                </div>
              ))}
              <div className="callout" style={{ marginTop: 14 }}>
                Xarajatlar tushumning {a.totals.revenue ? ((a.totals.cost / a.totals.revenue) * 100).toFixed(0) : 0}% ini tashkil qiladi. Transportni birlashtirish orqali yana ~15–30% tejash mumkin.
              </div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>So‘nggi savdolar</h3>
            <div className="tw">
              <table>
                <thead><tr><th>Sana</th><th>Mahsulot</th><th className="r">kg</th><th className="r">Narx</th><th className="r">Tushum</th><th>Xaridor</th><th>Hudud</th><th>Turi</th></tr></thead>
                <tbody>
                  {a.rows.slice(0, 25).map((o) => (
                    <tr key={o.id}>
                      <td>{dateUz(o.date)}</td>
                      <td><span className="row" style={{ gap: 6, alignItems: "center" }}><ProductIcon id={o.product} size={18} />{pname(o.product)}</span></td>
                      <td className="r">{fmt(o.kg)}</td><td className="r">{fmt(o.price)}</td><td className="r">{fmt(o.revenue)}</td><td>{o.buyer}</td><td>{rname(o.region)}</td>
                      <td>{o.direct ? <span className="pill ok">Vositachisiz</span> : <span className="pill">Bozor orqali</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
