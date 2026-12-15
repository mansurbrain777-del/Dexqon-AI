"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field, PageHeader, RegionSelect, Seg } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { DEMO_USERS, ROLE_LABEL, type Role } from "@/data/users";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { rname } from "@/lib/format";

const ROLE_ICON: Record<Role, string> = { farmer: "farm", buyer: "market", b2b: "box", logistics: "truck", admin: "shield" };
const ROLE_LINKS: Record<Role, [string, string][]> = {
  farmer: [["/marketplace", "E’lonlarim"], ["/ferma", "Aqlli ferma"], ["/analitika", "Analitika"], ["/auksion", "Auksion"]],
  admin: [["/admin", "Admin panel"], ["/narxlar", "Narxlar"], ["/kuzatuv", "QR kuzatuv"]],
  logistics: [["/logistika", "Logistika"], ["/marketplace", "Buyurtmalar"], ["/analitika", "Analitika"]],
  buyer: [["/marketplace", "Marketplace"], ["/auksion", "Auksion"], ["/xaridorlar", "Xaridorlar"]],
  b2b: [["/marketplace", "Marketplace"], ["/auksion", "Auksion"], ["/analitika", "Analitika"]],
};

export function Login({ user }: { user: Session | null }) {
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const next = sp.get("next") || "/";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ email: "", password: "", name: "", role: "farmer", region: "NV" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(body: object, url: string) {
    setBusy(true);
    setErr("");
    const r = await api<Session>(url, { body });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    toast(`Xush kelibsiz, ${r.data.name}!`);
    router.push(next);
    router.refresh();
  }
  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  if (user)
    return (
      <>
        <PageHeader kicker="Hisob" title={user.name}>Siz tizimdasiz.</PageHeader>
        <div className="grid g2">
          <div className="card">
            <dl className="small" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 14px" }}>
              <dt className="muted">Email</dt><dd className="mono">{user.email}</dd>
              <dt className="muted">Rol</dt><dd><span className="pill ok"><Icon name={ROLE_ICON[user.role]} size={14} />{ROLE_LABEL[user.role]}</span></dd>
              <dt className="muted">Hudud</dt><dd>{rname(user.region)}</dd>
            </dl>
            <div className="row" style={{ marginTop: 16 }}>
              <Link className="btn primary" href="/">Bosh sahifa</Link>
              <button className="btn danger" onClick={logout}><Icon name="auth" />Chiqish</button>
            </div>
          </div>
          <div className="card">
            <h3>Rolingiz uchun bo‘limlar</h3>
            <div className="row" style={{ marginTop: 10 }}>
              {ROLE_LINKS[user.role].map(([h, l]) => <Link key={h} className="btn" href={h}>{l}</Link>)}
            </div>
          </div>
        </div>
      </>
    );

  return (
    <>
      <PageHeader kicker="Xavfsiz kirish" title={mode === "login" ? "Kirish" : "Ro‘yxatdan o‘tish"}>
        Parollar serverda scrypt bilan hashlanadi, sessiya HttpOnly cookie’da HMAC imzo bilan saqlanadi. Urinishlar soni cheklangan.
      </PageHeader>
      <div className="grid g2">
        <div className="card">
          <Seg value={mode} onChange={(m) => { setMode(m); setErr(""); }} options={[["login", "Kirish"], ["register", "Ro‘yxatdan o‘tish"]]} />
          <form
            style={{ marginTop: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              void (mode === "login" ? submit({ email: f.email, password: f.password }, "/api/auth/login") : submit(f, "/api/auth/register"));
            }}
          >
            <div className="form" style={{ gridTemplateColumns: "1fr" }}>
              {mode === "register" && <Field label="Ism / tashkilot"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>}
              <Field label="Email"><input type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Parol">
                <input type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              </Field>
              {mode === "register" && (
                <>
                  <Field label="Rol">
                    <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
                      {(["farmer", "buyer", "b2b", "logistics"] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </select>
                  </Field>
                  <Field label="Hudud"><RegionSelect value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
                </>
              )}
            </div>
            {err && <p className="err" style={{ marginTop: 10 }}>{err}</p>}
            <button className="btn primary" style={{ marginTop: 14, width: "100%" }} disabled={busy}>
              {busy ? "Kuting…" : mode === "login" ? "Kirish" : "Hisob yaratish"}
            </button>
          </form>
        </div>
        <div className="card">
          <h3>Demo hisoblar</h3>
          <p className="muted small" style={{ marginBottom: 10 }}>Bir bosishda kiring — har bir rol o‘z imkoniyatlarini ko‘radi.</p>
          {DEMO_USERS.map((u) => (
            <button key={u.email} className="btn" style={{ width: "100%", justifyContent: "space-between", marginTop: 8 }} disabled={busy}
              onClick={() => submit({ email: u.email, password: u.pass }, "/api/auth/login")}>
              <span className="row" style={{ gap: 8, alignItems: "center" }}><Icon name={ROLE_ICON[u.role]} />{ROLE_LABEL[u.role]}</span>
              <span className="small muted mono">{u.email}</span>
            </button>
          ))}
          <p className="note">Parollar: Dehqon2026!, Xaridor2026!, Biznes2026!, Yuk2026!, Admin2026!</p>
        </div>
      </div>
    </>
  );
}
