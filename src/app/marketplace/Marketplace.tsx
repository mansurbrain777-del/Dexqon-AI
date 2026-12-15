"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DemoPill, Empty, Field, GradeSelect, Modal, PageHeader, ProductSelect, RegionSelect, Seg, Skeleton } from "@/components/ui";
import { ProductIcon } from "@/components/ProductIcon";
import { useToast } from "@/components/toast";
import { products, productById, pname } from "@/data/products";
import { regions } from "@/data/regions";
import type { Listing, Order } from "@/data/seed";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { dateUz, fmt, rname } from "@/lib/format";
import { Icon } from "@/components/Icon";

type Msg = { id: string; from: string; fromName: string; text: string; t: string; offer?: number };
type Tab = "list" | "orders" | "mine";
const STEPS: [Order["status"], string][] = [["new", "Yangi"], ["confirmed", "Tasdiqlandi"], ["shipped", "Yo‘lda"], ["delivered", "Yetkazildi"], ["done", "Yakunlandi"]];

export function Marketplace({ user }: { user: Session | null }) {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("list");
  const [flt, setFlt] = useState({ product: "", region: "", grade: "", q: "", sort: "new", favOnly: false });
  const qs = new URLSearchParams(Object.entries({ product: flt.product, region: flt.region, grade: flt.grade, q: flt.q, sort: flt.sort }).filter(([, v]) => v)).toString();
  const listings = useApi<Listing[]>(tab === "list" ? `/api/listings?${qs}` : tab === "mine" && user ? "/api/listings?mine=1" : null);
  const orders = useApi<Order[]>(tab === "orders" && user ? "/api/orders" : null);
  const [favs, setFavs] = useState<string[]>([]);
  const [modal, setModal] = useState<{ kind: "new" | "buy" | "chat" | "report"; l?: Listing } | null>(null);

  useEffect(() => setFavs(JSON.parse(localStorage.getItem("dn:favs") ?? "[]")), []);
  const toggleFav = (id: string) => {
    const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
    setFavs(next);
    localStorage.setItem("dn:favs", JSON.stringify(next));
  };
  const shown = useMemo(() => (listings.data ?? []).filter((l) => !flt.favOnly || favs.includes(l.id)), [listings.data, flt.favOnly, favs]);

  const needLogin = (msg = "Bu amal uchun tizimga kiring.") => {
    if (user) return false;
    toast(msg, "warn");
    return true;
  };
  const close = () => setModal(null);
  const done = (msg: string) => {
    toast(msg);
    close();
    void listings.reload();
    void orders.reload();
  };

  async function setStatus(o: Order, status: Order["status"]) {
    const r = await api(`/api/orders/${o.id}`, { method: "PATCH", body: { status } });
    if (r.ok) {
      toast(`${o.id}: holat yangilandi`);
      void orders.reload();
    } else toast(r.error, "bad");
  }
  async function toggleHidden(l: Listing) {
    const r = await api(`/api/listings/${l.id}`, { method: "PATCH", body: { status: l.status === "active" ? "hidden" : "active" } });
    if (r.ok) {
      toast("E’lon holati o‘zgardi");
      void listings.reload();
    } else toast(r.error, "bad");
  }
  const openNew = () =>
    user?.role === "farmer" || user?.role === "admin" ? setModal({ kind: "new" }) : toast("E’lonni faqat dehqon joylaydi. dehqon@demo.uz bilan kiring.", "warn");

  return (
    <>
      <PageHeader demo="DEMO e’lonlar"
        kicker="Smart Marketplace"
        title="Marketplace"
        actions={
          <>
            <DemoPill>To‘lov — demo simulyatsiya</DemoPill>
            <button className="btn primary" onClick={openNew}>+ E’lon joylash</button>
          </>
        }
      >
        Vositachisiz savdo: e’lon, narx taklifi va savdolashuv, chat, buyurtma va yetkazishni kuzatish, reyting va shikoyat.
      </PageHeader>

      <div className="tabs">
        <Seg value={tab} onChange={setTab} options={[["list", "E’lonlar"], ["orders", "Buyurtmalarim"], ["mine", "Mening e’lonlarim"]]} />
      </div>

      {tab === "list" && (
        <>
          <div className="card">
            <div className="form">
              <Field label="Qidirish"><input value={flt.q} onChange={(e) => setFlt({ ...flt, q: e.target.value })} placeholder="Fermer, sertifikat…" /></Field>
              <Field label="Mahsulot">
                <select value={flt.product} onChange={(e) => setFlt({ ...flt, product: e.target.value })}>
                  <option value="">Barchasi</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Hudud">
                <select value={flt.region} onChange={(e) => setFlt({ ...flt, region: e.target.value })}>
                  <option value="">Barchasi</option>
                  {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
                </select>
              </Field>
              <Field label="Nav">
                <select value={flt.grade} onChange={(e) => setFlt({ ...flt, grade: e.target.value })}>
                  <option value="">Barchasi</option><option>A</option><option>B</option><option>C</option>
                </select>
              </Field>
              <Field label="Saralash">
                <select value={flt.sort} onChange={(e) => setFlt({ ...flt, sort: e.target.value })}>
                  <option value="new">Yangilari</option><option value="price">Arzonroq</option><option value="rating">Reyting</option>
                </select>
              </Field>
              <label className="row small" style={{ alignItems: "center", gap: 6 }}>
                <input type="checkbox" checked={flt.favOnly} onChange={(e) => setFlt({ ...flt, favOnly: e.target.checked })} /> Faqat sevimlilar ({favs.length})
              </label>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            {listings.loading ? <Skeleton h={300} /> : !shown.length ? <Empty>Filtrlarga mos e’lon topilmadi.</Empty> : (
              <div className="cards">
                {shown.map((l) => (
                  <article key={l.id} className="card lst">
                    <div className="img">
                      <ProductIcon id={l.product} size={72} />
                      <button className="btn sm icon fav" aria-label="Sevimlilarga" style={favs.includes(l.id) ? { color: "var(--bad)" } : undefined} onClick={() => toggleFav(l.id)}>
                        <Icon name="heart" filled={favs.includes(l.id)} size={16} />
                      </button>
                    </div>
                    <div className="body">
                      <div className="ch"><h3>{pname(l.product)} · {fmt(l.left)} kg</h3><span className="pill">Nav {l.grade}</span></div>
                      <div className="price">{fmt(l.price)} so‘m/kg</div>
                      <div className="meta">
                        <span className="pill">{rname(l.region)}</span>
                        <span className="pill">Yig‘im {dateUz(l.harvest)}</span>
                        {l.cert && <span className="pill ok">{l.cert}</span>}
                        {l.delivery && <span className="pill info">Yetkazib beradi</span>}
                      </div>
                      {l.description && <p className="small muted">{l.description}</p>}
                      <div className="small muted">{l.farmer} · <span className="stars"><Icon name="star" filled size={13} /></span> {l.rating}</div>
                      <div className="row" style={{ marginTop: "auto" }}>
                        <button className="btn sm primary" onClick={() => !needLogin("Buyurtma uchun tizimga kiring (xaridor@demo.uz).") && setModal({ kind: "buy", l })}>Buyurtma</button>
                        <button className="btn sm" onClick={() => !needLogin() && setModal({ kind: "chat", l })}>Narx taklif / chat</button>
                        <button className="btn sm" title="Shikoyat" onClick={() => !needLogin() && setModal({ kind: "report", l })} aria-label="Shikoyat"><Icon name="flag" size={15} /></button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === "orders" &&
        (!user ? (
          <Empty>Buyurtmalarni ko‘rish uchun <Link href="/kirish">tizimga kiring</Link>.</Empty>
        ) : orders.loading ? (
          <Skeleton />
        ) : !orders.data?.length ? (
          <Empty>Hali buyurtma yo‘q.</Empty>
        ) : (
          <div className="grid" style={{ gap: 12 }}>
            {orders.data.slice(0, 30).map((o) => {
              const idx = STEPS.findIndex(([s]) => s === o.status);
              const isSeller = o.farmer === user.email || user.role === "admin" || user.role === "logistics";
              const next = STEPS[idx + 1];
              const canAdvance = next && (isSeller || next[0] === "done");
              return (
                <div key={o.id} className="card">
                  <div className="ch">
                    <div>
                      <div className="kicker">{o.id} · {dateUz(o.date)}</div>
                      <h3><ProductIcon id={o.product} /> {pname(o.product)} · {fmt(o.kg)} kg × {fmt(o.price)} = {fmt(o.revenue)} so‘m</h3>
                    </div>
                    <span className={`pill ${o.status === "cancelled" ? "bad" : o.status === "done" ? "ok" : "info"}`}>{o.status === "cancelled" ? "Bekor qilingan" : STEPS[idx]?.[1]}</span>
                  </div>
                  <p className="small muted" style={{ marginBottom: 10 }}>Xaridor: {o.buyer} · Hudud: {rname(o.region)} {o.direct && "· vositachisiz"}</p>
                  {o.status !== "cancelled" && (
                    <div className="steps">
                      {STEPS.map(([s, lab], i) => <span key={s} className={`${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}`}>{lab}</span>)}
                    </div>
                  )}
                  {o.status !== "done" && o.status !== "cancelled" && (
                    <div className="row" style={{ marginTop: 10 }}>
                      {canAdvance && <button className="btn sm primary" onClick={() => setStatus(o, next[0])}><Icon name="arrowRight" size={14} /> {next[1]}</button>}
                      {o.status === "new" && <button className="btn sm danger" onClick={() => setStatus(o, "cancelled")}>Bekor qilish</button>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

      {tab === "mine" &&
        (!user ? (
          <Empty>Mening e’lonlarim uchun <Link href="/kirish">tizimga kiring</Link>.</Empty>
        ) : listings.loading ? (
          <Skeleton />
        ) : !listings.data?.length ? (
          <Empty>Sizda e’lon yo‘q. «+ E’lon joylash» tugmasini bosing.</Empty>
        ) : (
          <div className="card tw">
            <table>
              <thead><tr><th>ID</th><th>Mahsulot</th><th className="r">Qoldiq</th><th className="r">Narx</th><th>Hudud</th><th>Holat</th><th></th></tr></thead>
              <tbody>
                {listings.data.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.id}</td>
                    <td><ProductIcon id={l.product} /> {pname(l.product)}</td>
                    <td className="r">{fmt(l.left)} / {fmt(l.kg)}</td>
                    <td className="r">{fmt(l.price)}</td>
                    <td>{rname(l.region)}</td>
                    <td><span className={`pill ${l.status === "active" ? "ok" : l.status === "sold" ? "info" : "warn"}`}>{{ active: "Faol", hidden: "Yashirin", sold: "Sotildi" }[l.status]}</span></td>
                    <td>{l.status !== "sold" && <button className="btn sm" onClick={() => toggleHidden(l)}>{l.status === "active" ? "Yashirish" : "Faollashtirish"}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <Modal open={modal?.kind === "new"} title="Yangi e’lon" onClose={close}><NewListing onDone={done} /></Modal>
      <Modal open={modal?.kind === "buy"} title="Buyurtma berish" onClose={close}>{modal?.l && <BuyForm l={modal.l} onDone={done} />}</Modal>
      <Modal open={modal?.kind === "chat"} title="Savdolashuv va chat" onClose={close}>{modal?.l && <Chat l={modal.l} user={user} />}</Modal>
      <Modal open={modal?.kind === "report"} title="Shikoyat" onClose={close}>{modal?.l && <Report l={modal.l} onDone={done} />}</Modal>
    </>
  );
}

function NewListing({ onDone }: { onDone: (m: string) => void }) {
  const [f, setF] = useState({ product: "tomato", region: "NV", grade: "A", kg: 1000, price: 7000, harvest: new Date().toISOString().slice(0, 10), delivery: false, cert: "", description: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: ref } = useApi<{ regions: { code: string; price: number | null }[] }>(`/api/map?product=${f.product}`);
  const market = ref?.regions.find((r) => r.code === f.region)?.price;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await api("/api/listings", { body: f });
    setBusy(false);
    if (r.ok) onDone("E’lon joylandi");
    else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
        <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
        <Field label="Miqdor, kg"><input type="number" min={10} required value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
        <Field label="Narx, so‘m/kg"><input type="number" min={100} required value={f.price} onChange={(e) => setF({ ...f, price: +e.target.value })} /></Field>
        <Field label="Sifat"><GradeSelect value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })} /></Field>
        <Field label="Yig‘im sanasi"><input type="date" required value={f.harvest} onChange={(e) => setF({ ...f, harvest: e.target.value })} /></Field>
        <Field label="Sertifikat (ixtiyoriy)"><input value={f.cert} onChange={(e) => setF({ ...f, cert: e.target.value })} placeholder="GlobalG.A.P., Organik…" /></Field>
        <label className="row small" style={{ alignItems: "center", gap: 6 }}>
          <input type="checkbox" checked={f.delivery} onChange={(e) => setF({ ...f, delivery: e.target.checked })} /> Yetkazib beraman
        </label>
        <Field label="Tavsif" className="span2"><textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      </div>
      {market ? (
        <div className={`callout ${f.price > market * 1.6 ? "warn" : ""}`} style={{ marginTop: 12 }}>
          Hududdagi ulgurji narx: <b>{fmt(market)} so‘m/kg</b>. Sizning narxingiz {Math.abs((f.price / market - 1) * 100).toFixed(0)}% {f.price >= market ? "yuqori" : "past"}.
        </div>
      ) : null}
      {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}><button className="btn primary" disabled={busy}>Joylash</button></div>
    </form>
  );
}

function BuyForm({ l, onDone }: { l: Listing; onDone: (m: string) => void }) {
  const [kg, setKg] = useState(Math.min(l.left, 100));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await api<Order>("/api/orders", { body: { listing: l.id, kg } });
    setBusy(false);
    if (r.ok) onDone(`Buyurtma ${r.data.id} yuborildi. To‘lov (demo) escrow’da saqlanadi.`);
    else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <p className="muted"><ProductIcon id={l.product} /> {pname(l.product)} · {l.farmer} · {rname(l.region)} · qoldiq {fmt(l.left)} kg</p>
      <div className="form" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}>
        <Field label="Miqdor, kg"><input type="number" min={1} max={l.left} value={kg} onChange={(e) => setKg(+e.target.value)} /></Field>
        <Field label="To‘lov usuli (demo)">
          <select><option>Click / Payme (escrow)</option><option>Bank o‘tkazmasi</option><option>Yetkazilganda naqd</option></select>
        </Field>
      </div>
      <div className="callout" style={{ marginTop: 12 }}>
        Jami: <b className="mono">{fmt(kg * l.price)} so‘m</b> ({fmt(kg)} kg × {fmt(l.price)}). Pul mahsulot qabul qilinguncha platformada saqlanadi.
      </div>
      {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}>
        <button className="btn primary" disabled={busy || kg < 1 || kg > l.left}>Buyurtmani tasdiqlash</button>
      </div>
    </form>
  );
}

function Chat({ l, user }: { l: Listing; user: Session | null }) {
  const msgs = useApi<Msg[]>(`/api/listings/${l.id}/messages`);
  const [text, setText] = useState("");
  const [offer, setOffer] = useState<number | "">("");
  const [err, setErr] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const r = await api(`/api/listings/${l.id}/messages`, { body: { text, offer: offer || undefined } });
    if (r.ok) {
      setText("");
      setOffer("");
      setErr("");
      void msgs.reload();
    } else setErr(r.error);
  }
  return (
    <div>
      <p className="muted small">{pname(l.product)} · so‘ralgan narx {fmt(l.price)} so‘m/kg · {l.farmer}</p>
      <div className="msgs" style={{ maxHeight: 300, minHeight: 120, marginTop: 10 }}>
        {!msgs.data?.length ? (
          <p className="msg sys">Hali xabar yo‘q. Birinchi bo‘lib yozing.</p>
        ) : (
          msgs.data.map((m) => (
            <div key={m.id} className={`msg ${m.from === user?.email ? "me" : "ai"}`}>
              <div className="small" style={{ opacity: 0.75 }}>{m.fromName}</div>
              {m.text}
              {m.offer && <div><span className="pill demo" style={{ marginTop: 4 }}>Taklif: {fmt(m.offer)} so‘m/kg</span></div>}
            </div>
          ))
        )}
      </div>
      <form onSubmit={send} className="chatbar">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Xabar…" />
        <input type="number" value={offer} onChange={(e) => setOffer(e.target.value ? +e.target.value : "")} placeholder="Narx taklifi" style={{ maxWidth: 140 }} />
        <button className="btn primary">Yuborish</button>
      </form>
      {err && <p className="err">{err}</p>}
    </div>
  );
}

function Report({ l, onDone }: { l: Listing; onDone: (m: string) => void }) {
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await api(`/api/listings/${l.id}/complaint`, { body: { reason } });
    if (r.ok) onDone("Shikoyat moderatorga yuborildi");
    else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <p className="muted small">E’lon {l.id} · {pname(l.product)} · {l.farmer}</p>
      <Field label="Sabab"><textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Narx noto‘g‘ri, mahsulot mos emas, firibgarlik…" /></Field>
      {err && <p className="err">{err}</p>}
      <div className="row" style={{ marginTop: 12, justifyContent: "flex-end" }}><button className="btn danger">Yuborish</button></div>
    </form>
  );
}
