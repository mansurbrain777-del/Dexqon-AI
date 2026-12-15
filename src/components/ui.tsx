"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { products } from "@/data/products";
import { regions } from "@/data/regions";
import { Icon } from "@/components/Icon";

/** demo — sahifadagi ma’lumot namoyish uchun ekanini sarlavha yonida ko‘rsatadi */
export function PageHeader({ kicker, title, children, actions, demo }: { kicker: string; title: string; children?: ReactNode; actions?: ReactNode; demo?: string }) {
  return (
    <header>
      <div>
        <div className="kicker">{kicker}</div>
        <h1>{title}{demo && <> <DemoPill>{demo}</DemoPill></>}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}

/** Hali haqiqiy manbaga ulanmagan (namoyish) ma’lumot belgisi — foydalanuvchiga «Tez kunda» deb ko‘rsatiladi */
export const DemoPill = (_: { children?: ReactNode }) => (
  <span className="pill demo" title="Namoyish ma’lumoti — haqiqiy manba tez kunda ulanadi">Tez kunda</span>
);

export function Kpi({ label, value, sub, hl, className = "" }: { label: ReactNode; value: ReactNode; sub?: ReactNode; hl?: boolean; className?: string }) {
  return (
    <div className={`card kpi ${hl ? "hl" : ""} ${className}`}>
      <span className="lab">{label}</span>
      <span className="val">{value}</span>
      {sub && <span className="sub">{sub}</span>}
    </div>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`f ${className}`}>{label}{children}</label>;
}

export function ProductSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>;
}
export function RegionSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props}>{regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select>;
}
export function GradeSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props}>{["A", "B", "C"].map((g) => <option key={g} value={g}>Nav {g}</option>)}</select>;
}

export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map(([v, l]) => <button key={String(v)} type="button" className={v === value ? "on" : ""} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

export function Bar({ pct, bad }: { pct: number; bad?: boolean }) {
  return <div className="bar"><span style={{ width: `${Math.max(0, Math.min(100, pct))}%`, ...(bad ? { background: "var(--bad)" } : {}) }} /></div>;
}

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose}>
      <div className="dh"><h2>{title}</h2><button className="btn icon" onClick={onClose} aria-label="Yopish"><Icon name="x" size={16} /></button></div>
      {open && children}
    </dialog>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="empty">{children}</div>;
export const Skeleton = ({ h = 160 }: { h?: number }) => <div className="skeleton" style={{ minHeight: h }} />;
