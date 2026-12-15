"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { nav, titleFor } from "@/data/nav";
import { ROLE_LABEL } from "@/data/users";
import { site } from "@/data/site";
import type { Session } from "@/server/auth";
import { api } from "@/lib/api";
import { Icon } from "./Icon";
import { ToastProvider } from "./toast";

export function Shell({ user, unread, children }: { user: Session | null; unread: number; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light" | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setTheme((localStorage.getItem("dn:theme") as "dark" | "light") ?? null);
    const on = () => setOnline(navigator.onLine);
    on();
    addEventListener("online", on);
    addEventListener("offline", on);
    return () => { removeEventListener("online", on); removeEventListener("offline", on); };
  }, []);
  useEffect(() => {
    if (theme) { document.documentElement.dataset.theme = theme; localStorage.setItem("dn:theme", theme); }
  }, [theme]);
  useEffect(() => setOpen(false), [path]);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const can = (roles?: string[]) => !roles || (user && (roles.includes(user.role) || user.role === "admin"));

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/kirish");
    router.refresh();
  }

  return (
    <ToastProvider>
      <div className="app">
        <aside className={`side ${open ? "open" : ""}`} aria-label="Asosiy menyu">
          <Link className="brand" href="/">
            <span className="logo"><Icon name="leaf" /></span>
            <b>Dehqon<span>Narxi</span><em>AI</em></b>
          </Link>
          <nav>
            {nav.map((g) => (
              <div key={g.group}>
                <div className="navgroup">{g.group}</div>
                {g.items.map((it) => (
                  <Link key={it.href} href={it.href} className={`nav ${isActive(it.href) ? "active" : ""}`}>
                    <Icon name={it.icon} />
                    <span>{it.href === "/kirish" && user ? user.name : it.label}</span>
                    {it.soon && <span className="soon" title="Namoyish ma’lumoti — haqiqiy manba tez kunda ulanadi">Tez kunda</span>}
                    {!can(it.roles) && <span className="lock"><Icon name="lock" size={13} /></span>}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="sidefoot"><span>Fermadan bozorgacha — aql bilan</span><span className="mono">{site.version} · demo</span></div>
        </aside>
        {open && <div className="backdrop" onClick={() => setOpen(false)} />}
        <div className="main">
          <header className="top">
            <button className="btn icon" id="drawerBtn" aria-label="Menyu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
            <span className="crumb">{titleFor(path)}</span>
            <span className="spacer" />
            <span className="pill demo hide-sm" title="Namoyish uchun test ma’lumotlari">DEMO</span>
            <span className={`pill hide-sm ${online ? "ok" : "warn"}`}><i className="dot" />{online ? "Onlayn" : "Oflayn"}</span>
            <button className="btn icon" aria-label="Mavzu" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              <Icon name={theme === "light" ? "moon" : "sun"} />
            </button>
            <Link className="btn icon bell" href="/bildirishnomalar" aria-label="Bildirishnomalar">
              <Icon name="notify" />{unread > 0 && <b>{unread}</b>}
            </Link>
            {user ? (
              <button className="btn" onClick={logout} title="Chiqish">
                <span className="pill ok">{ROLE_LABEL[user.role]}</span><span className="hide-sm">Chiqish</span>
              </button>
            ) : (
              <Link className="btn primary" href="/kirish">Kirish</Link>
            )}
          </header>
          <main className="view" id="view">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
