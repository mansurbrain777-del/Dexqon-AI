"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Empty, PageHeader, Skeleton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import type { Notice } from "@/data/seed";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ago } from "@/lib/format";

const CH: [string, string, string][] = [
  ["web", "Sayt ichida (toast)", "brauzer ochiq bo‘lganda"],
  ["push", "Push-bildirishnoma", "brauzer ruxsati kerak"],
  ["telegram", "Telegram", "server: TELEGRAM_BOT_TOKEN"],
  ["email", "Email", "server: SMTP (ulanmagan)"],
  ["sms", "SMS", "server: Eskiz.uz (ulanmagan)"],
];
const RULES: [string, string][] = [["buyer", "Yangi xaridor so‘rovi"], ["order", "Buyurtma holati"], ["offer", "Narx taklifi"], ["weather", "Ob-havo xavfi"], ["auction", "Auksion"]];
const KIND_ICON: Record<string, [string, string]> = {
  priceUp: ["trendUp", "var(--accent)"], priceDown: ["trendDown", "var(--bad)"], buyer: ["handshake", "var(--accent)"], weather: ["rain", "var(--info)"],
  auction: ["auction", "var(--gold)"], order: ["box", "var(--accent)"], offer: ["chat", "var(--info)"], test: ["notify", "var(--muted)"],
};

export function Notifications({ user }: { user: Session | null }) {
  const toast = useToast();
  const router = useRouter();
  const { data, loading, reload } = useApi<{ items: Notice[]; telegram: boolean }>("/api/notifications");
  const [ch, setCh] = useState<Record<string, boolean>>({ web: true });
  const [rules, setRules] = useState<Record<string, boolean>>({});
  const [th, setTh] = useState(5);

  useEffect(() => {
    setCh(JSON.parse(localStorage.getItem("dn:channels") ?? '{"web":true}'));
    setRules(JSON.parse(localStorage.getItem("dn:rules") ?? "{}"));
  }, []);
  const saveCh = (k: string, v: boolean) => {
    const n = { ...ch, [k]: v };
    setCh(n);
    localStorage.setItem("dn:channels", JSON.stringify(n));
    if (k === "push" && v && "Notification" in window) void Notification.requestPermission();
  };
  const saveRule = (k: string, v: boolean) => {
    const n = { ...rules, [k]: v };
    setRules(n);
    localStorage.setItem("dn:rules", JSON.stringify(n));
  };
  async function patch(body: object, msg?: string) {
    const r = await api<{ created: number }>("/api/notifications", { method: "PATCH", body });
    if (!r.ok) return toast(r.error, "bad");
    if (msg) toast(msg.replace("{n}", String(r.data.created)));
    void reload();
    router.refresh();
  }

  const items = (data?.items ?? []).filter((n) => rules[n.kind] !== false);
  return (
    <>
      <PageHeader demo="DEMO"
        kicker="Aqlli bildirishnomalar"
        title="Bildirishnomalar"
        actions={
          <>
            <button className="btn" onClick={() => patch({ all: true }, "Hammasi o‘qildi")}>Hammasini o‘qilgan</button>
            <button className="btn" onClick={() => patch({ test: true }, "Sinov bildirishnomasi yuborildi")}>Sinov</button>
          </>
        }
      >
        Har bir kanal faqat sizning roziligingiz bilan yoqiladi. Telegram server tomonida yuboriladi (.env.local da token bo‘lsa); Email va SMS — keyingi bosqich.
      </PageHeader>
      <div className="grid g3">
        <div className="card span2">
          <h3>Bildirishnomalar</h3>
          {!user && <p className="note" style={{ marginTop: 0 }}>Shaxsiy bildirishnomalar uchun <Link href="/kirish">tizimga kiring</Link>. Hozir umumiy bildirishnomalar ko‘rsatilmoqda.</p>}
          {loading && !data ? <Skeleton /> : !items.length ? <Empty>Bildirishnoma yo‘q.</Empty> : items.map((n) => (
            <div key={n.id} className="row" style={{ alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--line2)", opacity: n.read ? 0.6 : 1 }}>
              <span className="nIc" style={{ color: (KIND_ICON[n.kind] ?? KIND_ICON.test)[1] }}><Icon name={(KIND_ICON[n.kind] ?? KIND_ICON.test)[0]} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{n.title}</b> {!n.read && <span className="pill ok" style={{ marginLeft: 6 }}>yangi</span>}
                <div className="small muted">{n.body}</div>
                <div className="small muted">{ago(n.t, Math.max(Date.now(), new Date(n.t).getTime()))}</div>
              </div>
              {n.href && <Link className="btn sm" href={n.href} onClick={() => patch({ id: n.id })}>Ochish</Link>}
              {!n.read && <button className="btn sm" onClick={() => patch({ id: n.id })} aria-label="O‘qildi"><Icon name="check" size={15} /></button>}
            </div>
          ))}
        </div>
        <div>
          <div className="card">
            <h3>Kanallar (rozilik)</h3>
            {CH.map(([k, l, s]) => (
              <label key={k} className="row" style={{ justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line2)" }}>
                <span>{l}<br /><span className="small muted">{k === "telegram" && data?.telegram ? "server: ulangan" : s}</span></span>
                <input type="checkbox" checked={!!ch[k]} onChange={(e) => saveCh(k, e.target.checked)} />
              </label>
            ))}
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Qoidalar</h3>
            {RULES.map(([k, l]) => (
              <label key={k} className="row" style={{ justifyContent: "space-between", padding: "6px 0" }}>
                {l}
                <input type="checkbox" checked={rules[k] !== false} onChange={(e) => saveRule(k, e.target.checked)} />
              </label>
            ))}
            <label className="row" style={{ justifyContent: "space-between", padding: "6px 0" }}>
              Narx o‘zgarishi chegarasi, %
              <input type="number" min={1} max={50} value={th} onChange={(e) => setTh(+e.target.value)} style={{ width: 70 }} />
            </label>
            <button className="btn sm" style={{ marginTop: 8 }} onClick={() => patch({ scan: true, threshold: th }, "{n} ta narx o‘zgarishi topildi")}>Narxlarni tekshirish</button>
          </div>
        </div>
      </div>
    </>
  );
}
