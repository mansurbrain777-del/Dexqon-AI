"use client";
import Link from "next/link";
import { useState } from "react";
import { Empty, Field, Kpi, Modal, PageHeader, ProductSelect, RegionSelect, Skeleton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { useToast } from "@/components/toast";
import { pname } from "@/data/products";
import type { WasteItem } from "@/data/seed";
import type { Session } from "@/server/auth";
import type { WastePlan } from "@/lib/engine/waste";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmt, rname } from "@/lib/format";

type Row = { it: WasteItem; plan: WastePlan };

export function Waste({ user }: { user: Session | null }) {
  const toast = useToast();
  const { data, loading, reload } = useApi<Row[]>("/api/waste");
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(0);

  async function act(id: string, body: object, msg: string, kg = 0) {
    if (!user) return toast("Tizimga kiring", "warn");
    const r = await api(`/api/waste/${id}`, { method: "PATCH", body });
    if (r.ok) {
      toast(msg);
      setSaved((s) => s + kg);
      void reload();
    } else toast(r.error, "bad");
  }
  async function remove(id: string) {
    if (!user) return toast("Tizimga kiring", "warn");
    const r = await api(`/api/waste/${id}`, { method: "DELETE" });
    if (r.ok) void reload();
    else toast(r.error, "bad");
  }

  const rows = data ?? [];
  const totalKg = rows.reduce((s, r) => s + r.it.kg, 0);
  const atRisk = rows.reduce((s, r) => s + (r.it.kg * r.plan.expLoss) / 100, 0);

  return (
    <>
      <PageHeader demo="DEMO ro‘yxat"
        kicker="Oziq-ovqat isrofiga qarshi"
        title="Isrofga qarshi"
        actions={<button className="btn primary" onClick={() => (user ? setOpen(true) : toast("Mahsulot qo‘shish uchun tizimga kiring", "warn"))}>+ Mahsulot qo‘shish</button>}
      >
        Tez sotilishi kerak bo‘lgan, saqlash muddati yaqinlashgan yoki ko‘rinishi standartga mos kelmagan, ammo iste’molga yaroqli mahsulotlar uchun: chegirmali savdo, qayta ishlash, xayriya.
      </PageHeader>
      <div className="grid g4">
        <Kpi label="Ro‘yxatda" value={`${fmt(totalKg)} kg`} sub={`${rows.length} ta partiya`} />
        <Kpi label="Yo‘qotish xavfi" value={`${fmt(atRisk)} kg`} sub="choralar ko‘rilmasa" />
        <Kpi hl label="Bu sessiyada qutqarildi" value={`${fmt(saved)} kg`} sub={`≈ ${fmt(saved * 2.5)} kg CO₂ ekv.`} />
        <Kpi label="Shoshilinch (≤2 kun)" value={rows.filter((r) => r.it.daysLeft <= 2).length} sub="birinchi navbatda" />
      </div>
      <div style={{ marginTop: 14 }}>
        {loading && !data ? <Skeleton /> : !rows.length ? <Empty>Ro‘yxat bo‘sh.</Empty> : (
          <div className="cards">
            {rows.map(({ it, plan: pl }) => (
              <div key={it.id} className="card">
                <div className="ch">
                  <h3><ProductIcon id={it.product} /> {pname(it.product)} · {fmt(it.kg)} kg</h3>
                  <span className={`pill ${it.daysLeft <= 2 ? "bad" : it.daysLeft <= 7 ? "warn" : ""}`}>{it.daysLeft} kun qoldi</span>
                </div>
                <div className="small muted row" style={{ margin: "6px 0", gap: 4, alignItems: "center" }}>
                  <Icon name={it.checked ? "checkCircle" : "alert"} size={14} color={it.checked ? "var(--accent)" : "var(--gold)"} />
                  {rname(it.region)} · {it.cosmetic && "Ko‘rinishi standart emas · "}
                  {it.checked ? "sifat tekshirilgan" : "tekshirilmagan"} · yo‘qotish xavfi {pl.expLoss.toFixed(0)}%
                </div>
                <div className={`callout ${pl.action === "check" ? "warn" : ""}`}>
                  <b>{pl.label}</b>
                  {pl.price ? ` · ${fmt(pl.price)} so‘m/kg` : ""}
                  <br />
                  <span className="small">{pl.note}</span>
                  {pl.buyers?.length ? (<><br /><span className="small">Mos: {pl.buyers.map((b) => b.name).join(", ")}</span></>) : null}
                </div>
                <div className="row" style={{ marginTop: 10 }}>
                  {pl.action === "check" ? (
                    <>
                      <button className="btn sm primary" onClick={() => act(it.id, { checked: true }, "Sifat tasdiqlandi")}>Sifat tekshirildi</button>
                      <Link className="btn sm" href="/sifat">Skaner</Link>
                    </>
                  ) : (
                    <button className="btn sm primary" onClick={() => act(it.id, { done: true }, `${pl.label}: bajarildi`, it.kg)}>Amalga oshirish</button>
                  )}
                  <button className="btn sm danger" onClick={() => remove(it.id)} aria-label="O‘chirish"><Icon name="trash" size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Modal open={open} title="Mahsulot qo‘shish" onClose={() => setOpen(false)}>
        <AddForm onDone={() => { setOpen(false); toast("Qo‘shildi"); void reload(); }} />
      </Modal>
    </>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ product: "tomato", region: "NV", kg: 300, daysLeft: 3, cosmetic: false });
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await api("/api/waste", { body: f });
    if (r.ok) onDone();
    else setErr(r.error);
  }
  return (
    <form onSubmit={submit}>
      <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field label="Mahsulot"><ProductSelect value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} /></Field>
        <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
        <Field label="Miqdor, kg"><input type="number" min={1} value={f.kg} onChange={(e) => setF({ ...f, kg: +e.target.value })} /></Field>
        <Field label="Necha kun qoldi"><input type="number" min={0} value={f.daysLeft} onChange={(e) => setF({ ...f, daysLeft: +e.target.value })} /></Field>
        <label className="row small" style={{ alignItems: "center", gap: 6 }}>
          <input type="checkbox" checked={f.cosmetic} onChange={(e) => setF({ ...f, cosmetic: e.target.checked })} /> Ko‘rinishi standart emas
        </label>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}><button className="btn primary">Qo‘shish</button></div>
    </form>
  );
}
