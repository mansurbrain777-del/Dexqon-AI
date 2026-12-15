"use client";
import { useEffect, useState } from "react";
import { Empty, Field, GradeSelect, Modal, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { ProductIcon } from "@/components/ProductIcon";
import { useToast } from "@/components/toast";
import { pname } from "@/data/products";
import type { Auction } from "@/data/seed";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

type Row = Omit<Auction, "reserve"> & { reserve?: number; reserveMet: boolean };

function left(ms: number) {
  if (ms <= 0) return "tugadi";
  const h = Math.floor(ms / 3600e3), m = Math.floor((ms % 3600e3) / 60e3), s = Math.floor((ms % 60e3) / 1000);
  return h >= 24 ? `${Math.floor(h / 24)} kun ${h % 24} soat` : `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Auctions({ user }: { user: Session | null }) {
  const toast = useToast();
  const { data, loading, reload } = useApi<Row[]>("/api/auctions");
  const [now, setNow] = useState(Date.now());
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    const r = setInterval(() => void reload(), 15000);
    return () => { clearInterval(t); clearInterval(r); };
  }, [reload]);

  async function bid(a: Row) {
    if (!user) return toast("Taklif berish uchun xaridor sifatida kiring (xaridor@demo.uz).", "warn");
    const top = a.bids[0]?.amount ?? a.start, minInc = Math.max(50, Math.round((top * 0.02) / 50) * 50);
    const amount = amounts[a.id] ?? top + minInc;
    const r = await api(`/api/auctions/${a.id}/bid`, { body: { amount } });
    if (r.ok) { toast(`Taklifingiz qabul qilindi: ${fmt(amount)} so‘m/kg`); void reload(); } else toast(r.error, "bad");
  }

  return (
    <>
      <PageHeader demo="DEMO auksionlar" kicker="Smart Auksion" title="Auksion"
        actions={<button className="btn primary" onClick={() => (user?.role === "farmer" || user?.role === "admin" ? setOpen(true) : toast("Auksionni dehqon ochadi (dehqon@demo.uz).", "warn"))}>+ Auksion ochish</button>}>
        Boshlang‘ich va minimal (yashirin) narx, tugash vaqti, takliflar tarixi. Himoya: faqat tasdiqlangan xaridorlar, minimal qadam, daqiqalik limit, sotuvchining o‘ziga taklif berishi taqiqlangan, shubhali yuqori takliflar moderatsiyaga.
      </PageHeader>
      {loading && !data ? <Skeleton h={300} /> : !data?.length ? <Empty>Auksionlar yo‘q.</Empty> : (
        <div className="grid g2">
          {data.map((a) => {
            const top = a.bids[0], live = a.status === "live" && a.end > now;
            const minNext = (top?.amount ?? a.start) + Math.max(50, Math.round(((top?.amount ?? a.start) * 0.02) / 50) * 50);
            return (
              <div key={a.id} className="card">
                <div className="ch">
                  <div><div className="kicker">{a.id} · {rname(a.region)} · Nav {a.grade}</div><h2><ProductIcon id={a.product} /> {pname(a.product)} · {fmt(a.kg)} kg</h2></div>
                  <span className={`pill ${live ? "ok" : ""}`}>{live ? <><i className="dot" />Jonli</> : "Yakunlangan"}</span>
                </div>
                <div className="grid g3" style={{ gap: 10 }}>
                  <div className="kpi"><span className="lab">Eng yuqori</span><span className="val up" style={{ fontSize: 20 }}>{fmt(top?.amount ?? a.start)}</span><span className="sub">{top ? top.name : "boshlang‘ich narx"}</span></div>
                  <div className="kpi"><span className="lab">Qolgan vaqt</span><span className="val" style={{ fontSize: 20 }}>{left(a.end - now)}</span><span className="sub">{a.bids.length} ta taklif</span></div>
                  <div className="kpi"><span className="lab">Bozor narxi</span><span className="val" style={{ fontSize: 20 }}>{fmt(a.marketRef)}</span><span className="sub">ulgurji, so‘m/kg</span></div>
                </div>
                <p className="small muted" style={{ marginTop: 8 }}>
                  Sotuvchi: {a.farmer} · {a.reserve != null ? `Minimal narx (faqat sizga ko‘rinadi): ${fmt(a.reserve)}` : a.reserveMet ? "Minimal narxga yetildi" : "Minimal narxga hali yetilmadi"}
                </p>
                {live && (
                  <div className="row" style={{ marginTop: 10 }}>
                    <input type="number" style={{ maxWidth: 160 }} min={minNext} step={50} value={amounts[a.id] ?? minNext} onChange={(e) => setAmounts({ ...amounts, [a.id]: +e.target.value })} aria-label="Taklif" />
                    <button className="btn primary" onClick={() => bid(a)}>Taklif berish</button>
                    <span className="small muted">min {fmt(minNext)}</span>
                  </div>
                )}
                {!live && top && <div className="callout" style={{ marginTop: 10 }}>{a.reserveMet ? `G‘olib: ${top.name} — ${fmt(top.amount)} so‘m/kg (${fmt(top.amount * a.kg)} so‘m)` : "Minimal narxga yetilmadi — sotuvchi qaror qiladi."}</div>}
                <details style={{ marginTop: 10 }}>
                  <summary className="small" style={{ cursor: "pointer" }}>Takliflar tarixi</summary>
                  {a.bids.length ? a.bids.map((b, i) => (
                    <div key={i} className="row small" style={{ justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--line2)" }}>
                      <span>{b.name}</span><span className="mono">{fmt(b.amount)} · {new Date(b.t).toLocaleTimeString("uz-UZ")}</span>
                    </div>
                  )) : <p className="small muted">Hali taklif yo‘q.</p>}
                </details>
              </div>
            );
          })}
        </div>
      )}
      <Modal open={open} title="Auksion ochish" onClose={() => setOpen(false)}>
        <NewAuction onDone={() => { setOpen(false); toast("Auksion ochildi"); void reload(); }} />
      </Modal>
    </>
  );
}

function NewAuction({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ product: "grape", region: "SA", grade: "A", kg: 1000, start: 10000, reserve: 11500, hours: 24 });
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await api("/api/auctions", { body: f });
    if (r.ok) onDone(); else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
        <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
        <Field label="Sifat"><GradeSelect value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })} /></Field>
        <Field label="Miqdor, kg"><input type="number" min={100} value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
        <Field label="Boshlang‘ich narx"><input type="number" min={100} value={f.start} onChange={(e) => setF({ ...f, start: +e.target.value })} /></Field>
        <Field label="Minimal (yashirin) narx"><input type="number" min={100} value={f.reserve} onChange={(e) => setF({ ...f, reserve: +e.target.value })} /></Field>
        <Field label="Davomiyligi, soat"><input type="number" min={1} max={168} value={f.hours} onChange={(e) => setF({ ...f, hours: +e.target.value })} /></Field>
      </div>
      {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}><button className="btn primary">Ochish</button></div>
    </form>
  );
}
