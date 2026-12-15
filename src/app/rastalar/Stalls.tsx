"use client";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import { DemoPill, Empty, Field, Kpi, Modal, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { useToast } from "@/components/toast";
import { pname, type ProductId } from "@/data/products";
import { MARKETS, type Stall, type StallItem } from "@/data/stalls";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

function Qr({ id, size = 120 }: { id: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    QRCode.toDataURL(`${location.origin}/r/${id}`, { margin: 1, width: size * 2, color: { dark: "#06281C", light: "#ffffff" } }).then(setSrc);
  }, [id, size]);
  return <div style={{ width: size, height: size, background: "#fff", borderRadius: 10, padding: 4, flexShrink: 0 }}>{src && <img src={src} alt={`${id} QR`} width={size - 8} height={size - 8} />}</div>;
}

export function Stalls({ user }: { user: Session | null }) {
  const toast = useToast();
  const { data, loading, reload } = useApi<Stall[]>("/api/stalls");
  const [market, setMarket] = useState("");
  const [edit, setEdit] = useState<Stall | null>(null);
  const [create, setCreate] = useState(false);
  const canEdit = user?.role === "farmer" || user?.role === "admin";

  const markets = useMemo(() => [...new Set((data ?? []).map((s) => s.market))], [data]);
  const list = (data ?? []).filter((s) => !market || s.market === market);
  const scans = list.reduce((n, s) => n + s.scans, 0);

  return (
    <>
      <PageHeader kicker="Bozorlar uchun" title="Rasta QR-kodlari"
        actions={
          <>
            <Link className="btn" href={`/rastalar/chop${market ? `?market=${encodeURIComponent(market)}` : ""}`}><Icon name="download" />QR kartalarni chop etish</Link>
            <button className="btn primary" onClick={() => (canEdit ? setCreate(true) : toast("Rasta qo‘shish uchun sotuvchi (dehqon) hisobi bilan kiring", "warn"))}>+ Rasta qo‘shish</button>
          </>
        }>
        Har bir rastaga QR-kod. Xaridor telefon kamerasi bilan skanerlaydi va sotuvchi, bugungi narxlar hamda supermarket (Korzinka) narxi bilan solishtirishni ko‘radi. Sotuvchi narxni bir bosishda yangilaydi.
      </PageHeader>

      <div className="grid g4">
        <Kpi hl label="Rastalar" value={list.length} sub={market || `${markets.length} ta bozor`} />
        <Kpi label="QR skanerlar" value={fmt(scans)} sub="xaridorlar ko‘rgan" />
        <Kpi label="Mahsulot pozitsiyalari" value={list.reduce((n, s) => n + s.items.length, 0)} sub={`${list.reduce((n, s) => n + s.items.filter((i) => !i.inStock).length, 0)} tasi tugagan`} />
        <Kpi label="Bugun yangilangan" value={list.filter((s) => Date.now() - new Date(s.updated).getTime() < 864e5).length} sub="24 soat ichida" />
      </div>

      <div className="row" style={{ margin: "14px 0", gap: 8 }}>
        <button className={`btn sm ${!market ? "primary" : ""}`} onClick={() => setMarket("")}>Barcha bozorlar</button>
        {markets.map((m) => <button key={m} className={`btn sm ${market === m ? "primary" : ""}`} onClick={() => setMarket(m)}>{m}</button>)}
      </div>

      {loading && !data ? <Skeleton h={300} /> : !list.length ? <Empty>Rastalar yo‘q.</Empty> : (
        <div className="cards">
          {list.map((s) => (
            <div key={s.id} className="card">
              <div className="row" style={{ gap: 14, alignItems: "flex-start" }}>
                <Qr id={s.id} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="kicker">{s.market} · {rname(s.region)}</div>
                  <h3 style={{ margin: "4px 0" }}>{s.row}-{s.number} · {s.seller}</h3>
                  <div className="row" style={{ gap: 6 }}>
                    {s.demo && <DemoPill />}
                    <span className="pill"><Icon name="eye" size={12} />{s.scans}</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                {s.items.map((it) => (
                  <div key={it.product} className="row small" style={{ justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--line2)", opacity: it.inStock ? 1 : 0.5 }}>
                    <span className="row" style={{ gap: 6, alignItems: "center" }}><ProductIcon id={it.product} size={18} />{pname(it.product)} <span className="muted">· {it.grade}</span></span>
                    <b className="mono">{fmt(it.price)}</b>
                  </div>
                ))}
              </div>
              <div className="row" style={{ marginTop: 10, gap: 6 }}>
                <Link className="btn sm" href={`/r/${s.id}`} target="_blank"><Icon name="external" size={14} />Xaridor ko‘rinishi</Link>
                <Link className="btn sm" href={`/rastalar/chop?id=${s.id}`}><Icon name="download" size={14} />QR</Link>
                {canEdit && (user?.role === "admin" || !s.owner || s.owner === user?.email) && <button className="btn sm primary" onClick={() => setEdit(s)}>Narxlarni yangilash</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!edit} title={edit ? `${edit.row}-${edit.number} · narxlar` : ""} onClose={() => setEdit(null)}>
        {edit && (
          <ItemsForm initial={edit.items} submitLabel="Saqlash"
            onSubmit={async (items) => {
              const r = await api<Stall>(`/api/stalls/${edit.id}`, { method: "PATCH", body: { items } });
              if (!r.ok) return r.error;
              toast("Narxlar yangilandi — QR sahifada darhol ko‘rinadi");
              setEdit(null);
              void reload();
              return "";
            }} />
        )}
      </Modal>
      <Modal open={create} title="Yangi rasta" onClose={() => setCreate(false)}>
        <NewStall onDone={(id) => { setCreate(false); toast(`Rasta ${id} yaratildi`); void reload(); }} />
      </Modal>
    </>
  );
}

function ItemsForm({ initial, submitLabel, onSubmit, extra }: { initial: StallItem[]; submitLabel: string; onSubmit: (items: StallItem[]) => Promise<string>; extra?: React.ReactNode }) {
  const [items, setItems] = useState<StallItem[]>(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (i: number, p: Partial<StallItem>) => setItems(items.map((x, k) => (k === i ? { ...x, ...p } : x)));
  return (
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(await onSubmit(items)); setBusy(false); }}>
      {extra}
      {items.map((it, i) => (
        <div key={i} className="row" style={{ gap: 8, alignItems: "flex-end", marginTop: 8 }}>
          <Field label="Mahsulot"><ProductSelect value={it.product} onChange={(e) => set(i, { product: e.target.value as ProductId })} /></Field>
          <Field label="Narx, so‘m/kg"><input type="number" min={100} value={it.price} onChange={(e) => set(i, { price: +e.target.value })} style={{ width: 110 }} /></Field>
          <Field label="Nav">
            <select value={it.grade} onChange={(e) => set(i, { grade: e.target.value as StallItem["grade"] })}><option>A</option><option>B</option><option>C</option></select>
          </Field>
          <label className="row small" style={{ gap: 4, alignItems: "center", paddingBottom: 10 }}><input type="checkbox" checked={it.inStock} onChange={(e) => set(i, { inStock: e.target.checked })} />bor</label>
          <button type="button" className="btn sm danger" aria-label="O‘chirish" onClick={() => setItems(items.filter((_, k) => k !== i))}><Icon name="trash" size={14} /></button>
        </div>
      ))}
      <button type="button" className="btn sm" style={{ marginTop: 10 }} onClick={() => setItems([...items, { product: "tomato", price: 8000, grade: "A", inStock: true }])}>+ Mahsulot</button>
      {err && <p className="err" style={{ marginTop: 10 }}>{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}><button className="btn primary" disabled={busy || !items.length}>{submitLabel}</button></div>
    </form>
  );
}

function NewStall({ onDone }: { onDone: (id: string) => void }) {
  const [f, setF] = useState({ market: MARKETS[0].name, region: MARKETS[0].region, row: "A", number: 1, seller: "", phone: "" });
  return (
    <ItemsForm initial={[{ product: "tomato", price: 8000, grade: "A", inStock: true }]} submitLabel="Yaratish va QR olish"
      onSubmit={async (items) => {
        const r = await api<Stall>("/api/stalls", { body: { ...f, phone: f.phone || undefined, items } });
        if (!r.ok) return r.error;
        onDone(r.data.id);
        return "";
      }}
      extra={
        <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Field label="Bozor">
            <input list="markets" required value={f.market} onChange={(e) => { const m = MARKETS.find((x) => x.name === e.target.value); setF({ ...f, market: e.target.value, region: m?.region ?? f.region }); }} />
            <datalist id="markets">{MARKETS.map((m) => <option key={m.name} value={m.name} />)}</datalist>
          </Field>
          <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
          <Field label="Qator"><input required maxLength={6} value={f.row} onChange={(e) => setF({ ...f, row: e.target.value })} /></Field>
          <Field label="Rasta raqami"><input type="number" min={1} required value={f.number} onChange={(e) => setF({ ...f, number: +e.target.value })} /></Field>
          <Field label="Sotuvchi"><input required value={f.seller} onChange={(e) => setF({ ...f, seller: e.target.value })} /></Field>
          <Field label="Telefon (ixtiyoriy)"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+998 90 123 45 67" /></Field>
        </div>
      } />
  );
}
