"use client";
import { useEffect, useState } from "react";
import { DemoPill, Field, PageHeader, ProductSelect, RegionSelect, Skeleton, Kpi } from "@/components/ui";
import { useToast } from "@/components/toast";
import { FUEL_PRICE } from "@/data/market";
import { pname, productById } from "@/data/products";
import type { VehicleOption } from "@/lib/engine/transport";
import { api } from "@/lib/api";
import { fmt, rname } from "@/lib/format";
import { Icon } from "@/components/Icon";

type Res = {
  km: number; hours: number; opts: VehicleOption[]; rec: VehicleOption; needCold: boolean;
  pool: { farmer: string; kg: number }[]; pooled: { total: number; cost: number; vehicle: string; myShare: number; alone: number };
};
const TRACK = ["Buyurtma qabul qilindi", "Haydovchi tayinlandi", "Yuk ortildi", "Yo‘lda", "Manzilga yetdi"];

export function Logistics() {
  const toast = useToast();
  const [f, setF] = useState({ product: "tomato", kg: 1500, from: "NV", to: "TK" });
  const [res, setRes] = useState<Res | null>(null);
  const [err, setErr] = useState("");
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (f.from === f.to) { setErr("Jo‘natish va qabul hududlari bir xil — mahalliy yetkazish (25 km) hisoblandi."); }
    const t = setTimeout(async () => {
      const r = await api<Res>("/api/logistics", { body: f });
      if (r.ok) { setRes(r.data); if (f.from !== f.to) setErr(""); } else setErr(r.error);
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  // Yuk holati simulyatsiyasi (GPS demo)
  useEffect(() => {
    if (step < 0 || step >= TRACK.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 2500);
    return () => clearTimeout(t);
  }, [step]);

  const book = () => { setStep(0); toast(`Transport buyurtma qilindi: ${res?.rec.vh.name}`); };

  return (
    <>
      <PageHeader demo="DEMO" kicker="Smart Logistics AI" title="Logistika" actions={<DemoPill>GPS kuzatuv — demo</DemoPill>}>
        Yo‘nalish, masofa, yoqilg‘i, transport turi va sig‘imi. Tez buziladigan mahsulot uchun refrijerator tavsiya etiladi. Bir yo‘nalishdagi fermerlar yukini birlashtirib, xarajatni kamaytiring.
      </PageHeader>
      <div className="card">
        <div className="form">
          <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
          <Field label="Yuk, kg"><input type="number" min={10} value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
          <Field label="Qayerdan"><RegionSelect value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field>
          <Field label="Qayerga"><RegionSelect value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
        </div>
        {err && <p className="note">{err}</p>}
      </div>
      {!res ? <div style={{ marginTop: 14 }}><Skeleton h={260} /></div> : (
        <>
          <div className="grid g3" style={{ marginTop: 14 }}>
            <div className="card span2">
              <h3>{rname(f.from)} → {rname(f.to)} · {fmt(res.km)} km · ~{res.hours} soat</h3>
              <div className="grid g3" style={{ marginTop: 10 }}>
                <Kpi label="Masofa" value={`${fmt(res.km)} km`} sub="yo‘l bo‘yicha (taxminiy)" />
                <Kpi label="Yo‘lda vaqt" value={`${res.hours} soat`} sub="o‘rtacha 55 km/soat" />
                <Kpi label="Saqlanish" value={`${productById(f.product)?.life} kun`} sub={productById(f.product)?.cold ? "sovutish talab qiladi" : "oddiy transport mos"} />
              </div>
            </div>
            <div className="card">
              <div className="kicker">AI tavsiyasi</div>
              <h2>{res.rec.vh.name}</h2>
              <p className="muted small">{res.rec.trips} reys · sig‘im {res.rec.fill.toFixed(0)}% to‘ladi</p>
              <div className="grid g2" style={{ marginTop: 10 }}>
                <div className="kpi"><span className="lab">Jami</span><span className="val">{fmt(res.rec.cost)}</span></div>
                <div className="kpi"><span className="lab">1 kg uchun</span><span className="val">{fmt(res.rec.perKg)}</span></div>
              </div>
              <p className="note">Yoqilg‘i: {fmt(res.rec.fuel)} so‘m ({fmt(FUEL_PRICE)} so‘m/l). {res.needCold && <><Icon name="snowflake" size={14} color="var(--info)" /> {pname(f.product)} tez buziladi — refrijerator tanlandi.</>}</p>
              <button className="btn primary" style={{ marginTop: 8 }} onClick={book}>Transport buyurtma qilish</button>
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Transport turlari</h3>
            <div className="tw">
              <table>
                <thead><tr><th>Transport</th><th className="r">Sig‘im</th><th className="r">Reys</th><th className="r">To‘lish</th><th className="r">Yoqilg‘i</th><th className="r">Jami</th><th className="r">so‘m/kg</th><th>Mos</th></tr></thead>
                <tbody>
                  {res.opts.map((o) => (
                    <tr key={o.vh.id} className={o.vh.id === res.rec.vh.id ? "best" : ""}>
                      <td>{o.vh.name}</td><td className="r">{fmt(o.vh.cap)}</td><td className="r">{o.trips}</td><td className="r">{o.fill.toFixed(0)}%</td>
                      <td className="r">{fmt(o.fuel)}</td><td className="r">{fmt(o.cost)}</td><td className="r">{fmt(o.perKg)}</td><td>{o.ok ? <Icon name="checkCircle" color="var(--accent)" /> : <span className="down row" style={{ gap: 4, alignItems: "center" }}><Icon name="xCircle" size={16} />sovutgichsiz</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid g2" style={{ marginTop: 14 }}>
            <div className="card">
              <h3 className="row" style={{ gap: 8, alignItems: "center" }}><Icon name="handshake" color="var(--accent)" />Yuklarni birlashtirish</h3>
              <p className="muted small">{rname(f.from)}dan {rname(f.to)}ga shu hafta yuk jo‘natayotgan fermerlar (demo):</p>
              {res.pool.map((x) => (
                <div key={x.farmer} className="row small" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line2)", padding: "6px 0" }}><span>{x.farmer}</span><span className="mono">{fmt(x.kg)} kg</span></div>
              ))}
              <div className="row small" style={{ justifyContent: "space-between", padding: "6px 0" }}><b>Jami birgalikda</b><span className="mono">{fmt(res.pooled.total)} kg · {res.pooled.vehicle}</span></div>
              <div className="grid g3" style={{ marginTop: 12 }}>
                <div className="kpi"><span className="lab">Yolg‘iz</span><span className="val">{fmt(res.pooled.alone)}</span></div>
                <div className="kpi"><span className="lab">Ulushingiz</span><span className="val up">{fmt(res.pooled.myShare)}</span></div>
                <div className="kpi"><span className="lab">Tejash</span><span className="val up">{Math.max(0, (1 - res.pooled.myShare / res.pooled.alone) * 100).toFixed(0)}%</span></div>
              </div>
              <button className="btn primary" style={{ marginTop: 10 }} onClick={() => toast("Birlashish taklifi fermerlarga yuborildi (demo)")}>Birlashishni taklif qilish</button>
            </div>
            <div className="card">
              <h3 className="row" style={{ gap: 8, alignItems: "center" }}><Icon name="pin" color="var(--accent)" />Yuk holati</h3>
              {step < 0 ? <p className="muted small">Transport buyurtma qilinganda yuk holati shu yerda real vaqtda ko‘rinadi.</p> : (
                <div className="timeline" style={{ marginTop: 8 }}>
                  {TRACK.slice(0, step + 1).map((s, i) => (
                    <div key={s} className="ev"><b>{s}</b><div className="small muted">{new Date(Date.now() - (step - i) * 2500).toLocaleTimeString("uz-UZ")} · {i < 3 ? rname(f.from) : i === 4 ? rname(f.to) : "trassa"}</div></div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
