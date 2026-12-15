"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Empty, Field, Modal, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { useToast } from "@/components/toast";
import { pname } from "@/data/products";
import type { Batch } from "@/data/seed";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

type Row = Batch & { broken: number };

export function Trace({ user }: { user: Session | null }) {
  const toast = useToast();
  const { data, loading, reload, setData } = useApi<Row[]>("/api/trace");
  const [sel, setSel] = useState<string | null>(null);
  const [qr, setQr] = useState("");
  const [open, setOpen] = useState(false);
  const [ev, setEv] = useState({ step: "", place: "", note: "" });
  const b = data?.find((x) => x.id === sel) ?? data?.[0];

  useEffect(() => {
    if (!b) return;
    QRCode.toDataURL(`${location.origin}/api/trace/${b.id}`, { margin: 1, width: 360, color: { dark: "#06281C", light: "#ffffff" } }).then(setQr);
  }, [b]);

  const replace = (nb: Row) => setData((d) => d?.map((x) => (x.id === nb.id ? nb : x)) ?? null);
  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!b) return;
    const r = await api<Row>(`/api/trace/${b.id}`, { body: ev });
    if (r.ok) {
      replace(r.data);
      setEv({ step: "", place: "", note: "" });
      toast("Hodisa zanjirga qo‘shildi");
    } else toast(r.error, "bad");
  }
  async function tamper() {
    if (!b) return;
    const r = await api<Row>(`/api/trace/${b.id}`, { method: "PATCH", body: { index: Math.min(1, b.events.length - 1), note: "O‘zgartirilgan ma’lumot (demo)" } });
    if (r.ok) {
      replace(r.data);
      toast("Hodisa o‘zgartirildi — zanjir tekshiruvini ko‘ring", "warn");
    } else toast(r.error, "bad");
  }
  const openNew = () => (user?.role === "farmer" || user?.role === "admin" ? setOpen(true) : toast("Partiyani dehqon yaratadi (dehqon@demo.uz)", "warn"));

  return (
    <>
      <PageHeader demo="DEMO partiyalar" kicker="Blockchain-ready traceability" title="QR kuzatuv" actions={<button className="btn primary" onClick={openNew}>+ Partiya yaratish</button>}>
        Har bir partiya uchun QR-kod. Har bir hodisa oldingi hodisaning SHA-256 xeshi bilan bog‘lanadi — ma’lumot o‘zgartirilsa, zanjir buzilganini darhol ko‘rasiz.
      </PageHeader>
      {loading && !data ? <Skeleton /> : !data?.length ? <Empty>Partiyalar yo‘q.</Empty> : (
        <div className="grid g3">
          <div className="card">
            <h3>Partiyalar</h3>
            {data.map((x) => (
              <button key={x.id} className="btn" style={{ width: "100%", justifyContent: "space-between", marginTop: 8, ...(x.id === b?.id ? { borderColor: "var(--accent)" } : {}) }} onClick={() => setSel(x.id)}>
                <span><ProductIcon id={x.product} /> {x.id}</span>
                <span className="small muted">{fmt(x.kg)} kg {x.broken >= 0 && <Icon name="alert" size={14} color="var(--bad)" />}</span>
              </button>
            ))}
          </div>
          {b && (
            <div className="card span2">
              <div className="ch">
                <div>
                  <div className="kicker">{b.id}</div>
                  <h2><ProductIcon id={b.product} /> {pname(b.product)} · {fmt(b.kg)} kg</h2>
                  <p className="muted small">{b.farmer} · {rname(b.region)} · hosil {b.harvest}</p>
                </div>
                <span className={`pill ${b.broken < 0 ? "ok" : "bad"}`}><Icon name={b.broken < 0 ? "shield" : "alert"} size={14} />{b.broken < 0 ? "Zanjir butun" : `${b.broken + 1}-hodisa o‘zgartirilgan`}</span>
              </div>
              <div className="grid g2">
                <div>
                  <div className="timeline">
                    {b.events.map((e, i) => (
                      <div key={e.hash} className={`ev ${b.broken >= 0 && i >= b.broken ? "bad" : ""}`}>
                        <b>{e.step}</b>
                        <div className="small muted">{new Date(e.t).toLocaleString("uz-UZ")} · {e.who} · {rname(e.place)}</div>
                        {e.note && <div className="small">{e.note}</div>}
                        <div className="hash">#{e.hash.slice(0, 32)}…</div>
                      </div>
                    ))}
                  </div>
                  {user && user.role !== "buyer" && (
                    <form onSubmit={addEvent} className="form" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}>
                      <Field label="Hodisa"><input required value={ev.step} onChange={(e) => setEv({ ...ev, step: e.target.value })} placeholder="Omborga topshirildi" /></Field>
                      <Field label="Joy"><input required value={ev.place} onChange={(e) => setEv({ ...ev, place: e.target.value })} placeholder="Toshkent" /></Field>
                      <Field label="Izoh" className="span2"><input value={ev.note} onChange={(e) => setEv({ ...ev, note: e.target.value })} /></Field>
                      <button className="btn primary">Zanjirga qo‘shish</button>
                    </form>
                  )}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div className="qr">{qr && <img src={qr} alt={`${b.id} QR-kodi`} />}</div>
                  <p className="small muted" style={{ marginTop: 8 }}>Xaridor QR-kodni skanerlab partiya tarixini tekshiradi.</p>
                  <div className="row" style={{ justifyContent: "center", marginTop: 8 }}>
                    {qr && <a className="btn sm" href={qr} download={`${b.id}.png`}>QR yuklab olish</a>}
                    <a className="btn sm" href={`/api/trace/${b.id}`} target="_blank" rel="noreferrer">JSON</a>
                    {user?.role === "admin" && <button className="btn sm danger" onClick={tamper}>Demo: ma’lumotni buzish</button>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      <Modal open={open} title="Yangi partiya" onClose={() => setOpen(false)}>
        <NewBatch onDone={(id) => { setOpen(false); toast(`Partiya ${id} yaratildi`); void reload().then(() => setSel(id)); }} />
      </Modal>
    </>
  );
}

function NewBatch({ onDone }: { onDone: (id: string) => void }) {
  const [f, setF] = useState({ product: "tomato", region: "NV", kg: 1000, harvest: new Date().toISOString().slice(0, 10) });
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await api<Batch>("/api/trace", { body: f });
    if (r.ok) onDone(r.data.id);
    else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
        <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
        <Field label="Miqdor, kg"><input type="number" min={1} value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
        <Field label="Hosil sanasi"><input type="date" value={f.harvest} onChange={(e) => setF({ ...f, harvest: e.target.value })} /></Field>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}><button className="btn primary">Yaratish</button></div>
    </form>
  );
}
