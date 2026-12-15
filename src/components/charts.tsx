import type { ReactNode } from "react";
import { fmt } from "@/lib/format";

type Pt = { t: number; v: number };
export type Series = { data: Pt[]; color: string; width?: number; dash?: boolean; area?: boolean; endDot?: boolean };

/** Kutubxonasiz SVG chiziqli grafik (asl versiyadagi lineChart’ning React varianti) */
export function LineChart({ series, w = 760, h = 300, yfmt = fmt, xlabels = [], band, now }: {
  series: Series[]; w?: number; h?: number; yfmt?: (v: number) => string; xlabels?: [number, string][]; band?: { t: number; lo: number; hi: number }[]; now?: number;
}) {
  const L = 60, R = 16, T = 16, B = 30;
  const all = series.flatMap((s) => s.data.map((p) => p.v)).concat(band ? band.flatMap((b) => [b.lo, b.hi]) : []);
  if (!all.length) return null;
  let lo = Math.min(...all), hi = Math.max(...all);
  const pad = (hi - lo) * 0.1 || 1;
  lo -= pad; hi += pad;
  if (lo < 0 && Math.min(...all) >= 0) lo = 0;
  const xs = series.flatMap((s) => s.data.map((p) => p.t)).concat(band ? band.map((b) => b.t) : []);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const X = (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (w - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (h - T - B);
  const step = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4)));
  const tick = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => (hi - lo) / s <= 5) ?? step * 10;
  const grid: number[] = [];
  for (let v = Math.ceil(lo / tick) * tick; v <= hi; v += tick) grid.push(v);
  const path = (d: Pt[]) => d.map((p, i) => `${i ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img">
      {grid.map((v) => (
        <g key={v}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line2)" /><text x={L - 7} y={Y(v) + 4} textAnchor="end">{yfmt(v)}</text></g>
      ))}
      {xlabels.map(([tv, lab]) => <text key={tv} x={X(tv)} y={h - 9} textAnchor="middle">{lab}</text>)}
      {band && band.length > 1 && (
        <path d={`${band.map((b, i) => `${i ? "L" : "M"}${X(b.t)} ${Y(b.hi)}`).join(" ")} ${[...band].reverse().map((b) => `L${X(b.t)} ${Y(b.lo)}`).join(" ")}Z`} fill="var(--gold)" fillOpacity={0.16} />
      )}
      {series.map((s, i) => {
        if (!s.data.length) return null;
        const d = path(s.data), last = s.data[s.data.length - 1];
        return (
          <g key={i}>
            {s.area && <path d={`${d} L${X(last.t)} ${h - B} L${X(s.data[0].t)} ${h - B}Z`} fill={s.color} fillOpacity={0.14} />}
            <path d={d} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.2} strokeDasharray={s.dash ? "6 5" : undefined} strokeLinejoin="round" />
            {s.endDot && <circle cx={X(last.t)} cy={Y(last.v)} r={4.5} fill={s.color} stroke="var(--surface-solid)" strokeWidth={2} />}
          </g>
        );
      })}
      {now && <g><line x1={X(now)} x2={X(now)} y1={T} y2={h - B} stroke="var(--muted)" strokeDasharray="2 4" /><text x={X(now) + 5} y={T + 10}>bugun</text></g>}
    </svg>
  );
}

const gid = (c: string) => "g" + [...c].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);

export type BarItem = { label: string; v: number; color?: string; icon?: ReactNode; sub?: string };

/** Ustunli grafik: gradient, qiymat yorlig‘i, ixtiyoriy ikonka, animatsiya; manfiy qiymatlarni ham ko‘rsatadi */
export function BarChart({ items, w = 760, h = 260, color = "var(--accent)", yfmt = fmt, values = true }: { items: BarItem[]; w?: number; h?: number; color?: string; yfmt?: (v: number) => string; values?: boolean }) {
  const icons = items.some((i) => i.icon);
  const L = 56, R = 10, T = values ? 24 : 14, B = icons ? 58 : 34;
  const max = Math.max(...items.map((i) => i.v), 0), min = Math.min(...items.map((i) => i.v), 0), span = max - min || 1;
  const bw = (w - L - R) / Math.max(1, items.length), barW = Math.min(bw * 0.62, 84);
  const Y = (v: number) => T + ((max - v) / span) * (h - T - B);
  const colors = [...new Set(items.map((i) => i.color ?? color))];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" className="bars">
      <defs>
        {colors.map((c) => (
          <linearGradient key={c} id={gid(c)} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity="1" />
            <stop offset="1" stopColor={c} stopOpacity=".35" />
          </linearGradient>
        ))}
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const v = min + span * f;
        return <g key={f}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line2)" strokeDasharray={v === 0 ? undefined : "3 5"} /><text x={L - 8} y={Y(v) + 4} textAnchor="end">{yfmt(v)}</text></g>;
      })}
      {items.map((it, i) => {
        const cx = L + i * bw + bw / 2, c = it.color ?? color, top = Y(Math.max(0, it.v)), bot = Y(Math.min(0, it.v));
        const hh = Math.max(1.5, bot - top);
        return (
          <g key={i} className="bar" style={{ animationDelay: `${i * 60}ms` }}>
            <rect x={cx - barW / 2} y={top} width={barW} height={hh} rx={Math.min(8, barW / 4)} fill={`url(#${gid(c)})`} stroke={c} strokeOpacity=".55" />
            <rect x={cx - barW / 2} y={top} width={barW} height={Math.min(3, hh)} rx={1.5} fill={c} />
            <title>{`${it.label}: ${yfmt(it.v)}${it.sub ? " · " + it.sub : ""}`}</title>
            {values && <text className="val" x={cx} y={it.v >= 0 ? top - 7 : bot + 15} textAnchor="middle">{yfmt(it.v)}</text>}
            {it.icon && <g transform={`translate(${cx - 12} ${h - B + 6})`}>{it.icon}</g>}
            <text x={cx} y={h - 10} textAnchor="middle">{it.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export type RangeItem = { label: string; min: number; median: number; max: number; color?: string; icon?: ReactNode };

/** Narx diapazoni (dumbbell): min — mediana — max, har bir qator alohida */
export function RangeChart({ items, w = 760, yfmt = fmt }: { items: RangeItem[]; w?: number; yfmt?: (v: number) => string }) {
  const row = 46, L = 150, R = 60, T = 26, h = T + items.length * row + 8;
  const lo = Math.min(...items.map((i) => i.min)) * 0.9, hi = Math.max(...items.map((i) => i.max)) * 1.04;
  const X = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (w - L - R);
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" className="bars">
      {ticks.map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={T - 8} y2={h - 6} stroke="var(--line2)" strokeDasharray="3 5" /><text x={X(t)} y={T - 12} textAnchor="middle">{yfmt(t)}</text></g>)}
      {items.map((it, i) => {
        const y = T + i * row + row / 2, c = it.color ?? "var(--accent)";
        return (
          <g key={it.label} className="bar" style={{ animationDelay: `${i * 70}ms` }}>
            <rect x={8} y={y - row / 2 + 4} width={w - 16} height={row - 8} rx={10} fill={i % 2 ? "transparent" : "var(--surface2)"} opacity=".55" />
            {it.icon && <g transform={`translate(16 ${y - 12})`}>{it.icon}</g>}
            <text className="lbl" x={it.icon ? 48 : 16} y={y + 4}>{it.label}</text>
            <line x1={X(it.min)} x2={X(it.max)} y1={y} y2={y} stroke={c} strokeWidth="8" strokeLinecap="round" opacity=".28" />
            <circle cx={X(it.min)} cy={y} r="5" fill="var(--bg)" stroke={c} strokeWidth="2" />
            <circle cx={X(it.max)} cy={y} r="5" fill="var(--bg)" stroke={c} strokeWidth="2" />
            <circle cx={X(it.median)} cy={y} r="8" fill={c} stroke="var(--bg)" strokeWidth="2.5" />
            <text className="val" x={X(it.median)} y={y - 13} textAnchor="middle">{yfmt(it.median)}</text>
            {it.max > it.min && <text x={X(it.max) + 10} y={y + 4}>{yfmt(it.max)}</text>}
            <title>{`${it.label}: min ${yfmt(it.min)} · mediana ${yfmt(it.median)} · max ${yfmt(it.max)}`}</title>
          </g>
        );
      })}
    </svg>
  );
}
