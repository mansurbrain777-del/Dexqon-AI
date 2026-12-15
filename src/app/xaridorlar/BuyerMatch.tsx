"use client";
import { useEffect, useState } from "react";
import { DemoPill, Empty, Field, GradeSelect, PageHeader, ProductSelect, RegionSelect, Skeleton, Kpi } from "@/components/ui";
import { useToast } from "@/components/toast";
import type { AiCfg } from "@/data/market";
import type { Candidate, Plan } from "@/lib/engine/match";
import { api } from "@/lib/api";
import { fmt, rname } from "@/lib/format";
import { Icon } from "@/components/Icon";

type Result = { cands: Candidate[]; singles: Plan[]; split: Plan | null; coverable: number; weights: AiCfg };

function PlanView({ p, title, onSend }: { p: Plan; title: string; onSend: (p: Plan) => void }) {
  return (
    <div className="card">
      <div className="kicker">{title}</div>
      <h2 className="mono up" style={{ margin: "6px 0" }}>{fmt(p.net)} so‘m</h2>
      <p className="small muted">Tushum {fmt(p.revenue)} − transport {fmt(p.transport)}</p>
      {p.buyers.map((x) => (
        <div key={x.b.id} className="row small" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line2)", padding: "6px 0" }}>
          <span>{x.b.name}</span>
          <span className="mono">{fmt(x.take)} kg × {fmt(x.price)}</span>
        </div>
      ))}
      <button className="btn sm primary" style={{ marginTop: 10 }} onClick={() => onSend(p)}>Ushbu rejani yuborish</button>
    </div>
  );
}

export function BuyerMatch() {
  const toast = useToast();
  const [f, setF] = useState({ product: "tomato", kg: 600, region: "NV", grade: "A" });
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const r = await api<Result>("/api/match", { body: f });
      if (r.ok) { setRes(r.data); setErr(""); } else setErr(r.error);
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  const send = (names: string[]) => {
    setSent((s) => [...new Set([...s, ...names])]);
    toast(`Taklif yuborildi: ${names.join(", ")}. Shartnoma faqat ikki tomon roziligi bilan tuziladi.`);
  };
  const bestSingle = res?.singles[0];
  const gain = res?.split && bestSingle ? res.split.net - bestSingle.net : null;

  return (
    <>
      <PageHeader demo="DEMO xaridorlar" kicker="AI Buyer Matching" title="Xaridor topish" actions={<DemoPill>Demo xaridorlar</DemoPill>}>
        Mahsulotingizga mos xaridorlar: bitta xaridorga to‘liq yoki bir nechtasiga bo‘lib sotish solishtiriladi. Mezonlar: narx, masofa, to‘lov sharti, reyting, sifat talabi. Shartnoma faqat sizning roziligingiz bilan.
      </PageHeader>
      <div className="card">
        <div className="form">
          <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
          <Field label="Miqdor, kg"><input type="number" min={10} value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
          <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
          <Field label="Sifat"><GradeSelect value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })} /></Field>
        </div>
        {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
      </div>
      {!res ? <div style={{ marginTop: 14 }}><Skeleton h={260} /></div> : !res.cands.length ? (
        <div style={{ marginTop: 14 }}><Empty>Bu mahsulot va nav uchun mos xaridor topilmadi. Navni pastroq tanlang yoki marketplace’da e’lon joylang.</Empty></div>
      ) : (
        <>
          <div className="grid g4" style={{ marginTop: 14 }}>
            <Kpi label="Mos xaridorlar" value={res.cands.length} sub="ball bo‘yicha saralangan" />
            <Kpi label="Umumiy talab" value={`${fmt(res.coverable)} kg`} sub={res.coverable >= f.kg ? "partiyani to‘liq qoplaydi" : "partiyadan kam"} />
            <Kpi hl label="Eng yaxshi reja" value={fmt(Math.max(bestSingle?.net ?? 0, res.split?.net ?? 0))} sub="sof tushum, so‘m" />
            <Kpi label="Bo‘lib sotish foydasi" value={gain == null ? "—" : <span className={gain >= 0 ? "up" : "down"}>{gain >= 0 ? "+" : ""}{fmt(gain)}</span>} sub="bitta xaridorga nisbatan" />
          </div>
          <div className="grid g2" style={{ marginTop: 14 }}>
            {bestSingle ? <PlanView p={bestSingle} title="Bitta xaridorga to‘liq" onSend={(p) => send(p.buyers.map((x) => x.b.name))} /> : (
              <div className="card"><div className="kicker">Bitta xaridorga to‘liq</div><p className="muted" style={{ marginTop: 8 }}>Hech bir xaridor {fmt(f.kg)} kg ni to‘liq olmaydi — bo‘lib sotish kerak.</p></div>
            )}
            {res.split ? <PlanView p={res.split} title="Bir nechta xaridorga bo‘lib" onSend={(p) => send(p.buyers.map((x) => x.b.name))} /> : (
              <div className="card"><div className="kicker">Bo‘lib sotish</div><p className="muted" style={{ marginTop: 8 }}>Xaridorlar talabi yig‘indisi partiyani qoplamaydi yoki bo‘lib sotish foydasiz.</p></div>
            )}
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Barcha mos xaridorlar (ball bo‘yicha)</h3>
            <div className="tw">
              <table>
                <thead><tr><th>Xaridor</th><th>Turi</th><th>Hudud</th><th className="r">So‘rov kg</th><th className="r">Narx</th><th className="r">Masofa</th><th>To‘lov</th><th>Reyting</th><th>Sifat</th><th className="r">Ball</th><th></th></tr></thead>
                <tbody>
                  {res.cands.map((x) => (
                    <tr key={x.b.id}>
                      <td>{x.b.name}</td><td>{x.b.type}</td><td>{rname(x.b.region)}</td><td className="r">{fmt(x.cap)}</td><td className="r">{fmt(x.price)}</td>
                      <td className="r">{x.b.pickup ? "o‘zi oladi" : `${fmt(x.km)} km`}</td><td>{x.b.pay}</td><td><span className="stars"><Icon name="star" filled size={13} /></span> {x.b.rating}</td><td>{x.b.quality}+</td><td className="r"><b>{x.score}</b></td>
                      <td>{sent.includes(x.b.name) ? <span className="pill ok">Yuborildi</span> : <button className="btn sm" onClick={() => send([x.b.name])}>Taklif yuborish</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="note">Ball og‘irliklari: narx {res.weights.wPrice}, masofa {res.weights.wDist}, to‘lov {res.weights.wPay}, reyting {res.weights.wRating}, sifat {res.weights.wQuality} (admin panelda sozlanadi).</p>
          </div>
        </>
      )}
    </>
  );
}
