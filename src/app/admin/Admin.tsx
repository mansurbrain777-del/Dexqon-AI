"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Kpi, Modal, PageHeader, ProductSelect, RegionSelect, Seg, Skeleton, GradeSelect } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import type { AiCfg } from "@/data/market";
import { ROLE_LABEL, type Role } from "@/data/users";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ago, fmt, rname } from "@/lib/format";

type Stats = {
  counts: { users: number; blocked: number; listings: number; orders: number; gmv: number; stale: number; unverified: number; complaints: number };
  users: { email: string; name: string; role: Role; region: string; blocked: boolean; created: string }[];
  complaints: { id: string; listing: string; by: string; reason: string; t: string; status: "open" | "resolved" }[];
  audit: { t: string; who: string; action: string; detail: string }[];
  aiCfg: AiCfg;
};
type Tab = "overview" | "users" | "prices" | "ai" | "audit";

export function Admin({ me }: { me: string }) {
  const toast = useToast();
  const router = useRouter();
  const { data, loading, reload } = useApi<Stats>("/api/admin/stats");
  const [tab, setTab] = useState<Tab>("overview");
  const [cfg, setCfg] = useState<AiCfg | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [price, setPrice] = useState({ product: "tomato", region: "NV", place: "", type: "wholesale", price: 6000, grade: "A" });
  useEffect(() => { if (data) setCfg(data.aiCfg); }, [data]);

  async function call(url: string, method: string, body: object | undefined, msg: string) {
    const r = await api(url, { method, body });
    if (r.ok) { toast(msg); void reload(); } else toast(r.error, "bad");
    return r.ok;
  }
  async function reset() {
    setConfirm(false);
    if (await call("/api/admin/reset", "POST", {}, "Demo ma’lumotlar boshlang‘ich holatga qaytarildi")) router.refresh();
  }

  if (loading && !data) return <Skeleton h={400} />;
  if (!data) return <div className="callout bad">Admin ma’lumotlari yuklanmadi.</div>;
  const c = data.counts;
  const wSum = cfg ? cfg.wPrice + cfg.wDist + cfg.wPay + cfg.wRating + cfg.wQuality : 0;

  return (
    <>
      <PageHeader demo="DEMO ma’lumotlar" kicker="Boshqaruv" title="Admin panel"
        actions={<button className="btn danger" onClick={() => setConfirm(true)}><Icon name="refresh" />Demo holatga qaytarish</button>}>
        Foydalanuvchilar, narxlar moderatsiyasi, shikoyatlar, AI sozlamalari va audit jurnali. Barcha amallar serverda rol bo‘yicha tekshiriladi va jurnalga yoziladi.
      </PageHeader>
      <div className="tabs"><Seg value={tab} onChange={setTab} options={[["overview", "Umumiy"], ["users", "Foydalanuvchilar"], ["prices", "Narx kiritish"], ["ai", "AI sozlamalari"], ["audit", "Audit jurnali"]]} /></div>

      {tab === "overview" && (
        <>
          <div className="grid g4">
            <Kpi hl label="GMV (savdo hajmi)" value={fmt(c.gmv)} sub="so‘m, barcha buyurtmalar" />
            <Kpi label="Foydalanuvchilar" value={c.users} sub={`${c.blocked} ta bloklangan`} />
            <Kpi label="Faol e’lonlar" value={c.listings} sub={`${c.orders} ta buyurtma`} />
            <Kpi label="Ochiq shikoyatlar" value={<span className={c.complaints ? "down" : "up"}>{c.complaints}</span>} sub="moderatsiya kutmoqda" />
          </div>
          <div className="grid g2" style={{ marginTop: 14 }}>
            <div className="card">
              <h3>Ma’lumot sifati</h3>
              <div className={`callout ${c.stale ? "warn" : ""}`} style={{ marginBottom: 8 }}><b>{c.stale}</b> ta narx 72 soatdan eski — AI hisob-kitobida ishlatilmaydi.</div>
              <div className={`callout ${c.unverified ? "warn" : ""}`}><b>{c.unverified}</b> ta narx tasdiqlanmagan (foydalanuvchi xabari).</div>
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setTab("prices")}>Yangi narx kiritish <Icon name="arrowRight" size={14} /></button>
            </div>
            <div className="card">
              <h3>Shikoyatlar</h3>
              {!data.complaints.length ? <p className="muted small">Shikoyat yo‘q.</p> : data.complaints.slice(0, 10).map((x) => (
                <div key={x.id} className="row small" style={{ justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line2)" }}>
                  <span style={{ flex: 1, minWidth: 0 }}><b>{x.listing}</b> · {x.reason}<br /><span className="muted">{x.by} · {ago(x.t, Date.now())}</span></span>
                  {x.status === "open" ? <button className="btn sm" onClick={() => call("/api/admin/users", "PATCH", { complaint: x.id }, "Shikoyat yopildi")}>Yopish</button> : <span className="pill ok">Hal qilindi</span>}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === "users" && (
        <div className="card tw">
          <table>
            <thead><tr><th>Ism</th><th>Email</th><th>Rol</th><th>Hudud</th><th>Holat</th><th></th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.email}>
                  <td>{u.name}</td><td className="mono small">{u.email}</td><td>{ROLE_LABEL[u.role]}</td><td>{rname(u.region)}</td>
                  <td>{u.blocked ? <span className="pill bad">Bloklangan</span> : <span className="pill ok">Faol</span>}</td>
                  <td>{u.email !== me && <button className={`btn sm ${u.blocked ? "" : "danger"}`} onClick={() => call("/api/admin/users", "PATCH", { email: u.email, blocked: !u.blocked }, u.blocked ? "Blokdan chiqarildi" : "Bloklandi")}>{u.blocked ? "Ochish" : "Bloklash"}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "prices" && (
        <div className="card">
          <h3>Tasdiqlangan narx kiritish</h3>
          <p className="muted small">Kiritilgan narx darhol «jonli» bo‘ladi va AI tavsiyalari, xarita hamda kalkulyatorda ishlatiladi.</p>
          <form className="form" style={{ marginTop: 12 }} onSubmit={async (e) => { e.preventDefault(); if (await call("/api/prices", "POST", price, "Narx qo‘shildi")) setPrice({ ...price, place: "" }); }}>
            <Field label="Mahsulot"><ProductSelect value={price.product} onChange={(e) => setPrice({ ...price, product: e.target.value })} /></Field>
            <Field label="Hudud"><RegionSelect value={price.region} onChange={(e) => setPrice({ ...price, region: e.target.value })} /></Field>
            <Field label="Manba / bozor"><input required minLength={2} value={price.place} onChange={(e) => setPrice({ ...price, place: e.target.value })} placeholder="Qarshi ulgurji bozori" /></Field>
            <Field label="Turi">
              <select value={price.type} onChange={(e) => setPrice({ ...price, type: e.target.value })}>
                <option value="wholesale">Ulgurji</option><option value="retail">Chakana</option><option value="offer">Xarid taklifi</option><option value="official">Rasmiy</option><option value="export">Eksport</option>
              </select>
            </Field>
            <Field label="Narx, so‘m/kg"><input type="number" min={50} value={price.price} onChange={(e) => setPrice({ ...price, price: +e.target.value })} /></Field>
            <Field label="Nav"><GradeSelect value={price.grade} onChange={(e) => setPrice({ ...price, grade: e.target.value })} /></Field>
            <div className="row" style={{ alignItems: "flex-end" }}><button className="btn primary">Qo‘shish</button></div>
          </form>
        </div>
      )}

      {tab === "ai" && cfg && (
        <div className="grid g2">
          <div className="card">
            <h3>Xaridor tanlash og‘irliklari</h3>
            {([["wPrice", "Narx"], ["wDist", "Masofa"], ["wPay", "To‘lov sharti"], ["wRating", "Reyting"], ["wQuality", "Sifat mosligi"]] as [keyof AiCfg, string][]).map(([k, l]) => (
              <div key={k} style={{ margin: "12px 0" }}>
                <div className="ch small"><span>{l}</span><b className="mono">{cfg[k]}</b></div>
                <input type="range" min={0} max={100} value={cfg[k]} onChange={(e) => setCfg({ ...cfg, [k]: +e.target.value })} />
              </div>
            ))}
            <p className="note">Jami og‘irlik: {wSum} (nisbiy ahamiyat; 100 bo‘lishi shart emas).</p>
          </div>
          <div className="card">
            <h3>Prognoz chegaralari</h3>
            <div className="form" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <Field label="Minimal tarix, kun"><input type="number" min={30} max={730} value={cfg.minHistory} onChange={(e) => setCfg({ ...cfg, minHistory: +e.target.value })} /></Field>
              <Field label="Maksimal ufq, kun"><input type="number" min={1} max={180} value={cfg.maxHorizon} onChange={(e) => setCfg({ ...cfg, maxHorizon: +e.target.value })} /></Field>
            </div>
            <div className="callout" style={{ marginTop: 12 }}>Tarix yetarli bo‘lmasa yoki ufq chegaradan oshsa, AI prognoz bermaydi va sababini ochiq aytadi.</div>
            <button className="btn primary" style={{ marginTop: 12 }} onClick={() => call("/api/admin/config", "PUT", cfg, "AI sozlamalari saqlandi")}>Saqlash</button>
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="card tw">
          <table>
            <thead><tr><th>Vaqt</th><th>Kim</th><th>Amal</th><th>Tafsilot</th></tr></thead>
            <tbody>
              {data.audit.map((x, i) => (
                <tr key={i}><td className="small">{new Date(x.t).toLocaleString("uz-UZ")}</td><td className="mono small">{x.who}</td><td>{x.action}</td><td className="small muted" style={{ whiteSpace: "normal" }}>{x.detail}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={confirm} title="Demo holatga qaytarish" onClose={() => setConfirm(false)}>
        <p>Barcha e’lonlar, buyurtmalar, auksionlar va o‘zgarishlar boshlang‘ich demo holatiga qaytariladi. Davom etilsinmi?</p>
        <div className="row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
          <button className="btn" onClick={() => setConfirm(false)}>Bekor qilish</button>
          <button className="btn danger" onClick={reset}>Qaytarish</button>
        </div>
      </Modal>
    </>
  );
}
