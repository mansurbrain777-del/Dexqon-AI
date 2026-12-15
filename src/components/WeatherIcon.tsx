/** Ob-havo uchun rangli SVG ikonkalar (WMO kodiga qarab) — emoji o‘rniga */
export type WeatherKind = "sun" | "partly" | "cloud" | "fog" | "drizzle" | "rain" | "snow" | "storm";

export const wmoKind = (c: number): WeatherKind =>
  c === 0 ? "sun" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : c <= 67 ? "rain" : c <= 77 ? "snow" : c <= 82 ? "rain" : c <= 86 ? "snow" : "storm";

export const wmoLabel = (c: number) =>
  ({ sun: "Ochiq", partly: "Biroz bulutli", cloud: "Bulutli", fog: "Tuman", drizzle: "Mayda yomg‘ir", rain: "Yomg‘ir", snow: "Qor", storm: "Momaqaldiroq" })[wmoKind(c)];

const Sun = ({ cx = 24, cy = 24, r = 8 }: { cx?: number; cy?: number; r?: number }) => (
  <g>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={cx + Math.cos(a) * (r + 3)} y1={cy + Math.sin(a) * (r + 3)} x2={cx + Math.cos(a) * (r + 7)} y2={cy + Math.sin(a) * (r + 7)} stroke="#F4C95D" strokeWidth="2.6" strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r} fill="url(#wi-sun)" />
  </g>
);
const Cloud = ({ dy = 0, dark = false }: { dy?: number; dark?: boolean }) => (
  <path d={`M14 ${36 + dy}h21a7 7 0 0 0 .6-14A10 10 0 0 0 16.2 ${24 + dy}.5 6 6 0 0 0 14 ${36 + dy}z`} fill={dark ? "url(#wi-cloud-d)" : "url(#wi-cloud)"} stroke={dark ? "#5b6b78" : "#b9c8d3"} strokeWidth="1" />
);
const Drops = ({ n = 3, len = 5 }: { n?: number; len?: number }) => (
  <g stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => <line key={i} x1={17 + i * 7} y1="39" x2={15 + i * 7} y2={39 + len} />)}
  </g>
);

export function WeatherIcon({ code, kind, size = 40 }: { code?: number; kind?: WeatherKind; size?: number }) {
  const k = kind ?? wmoKind(code ?? 0);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label={wmoLabel(code ?? 0)} role="img" style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id="wi-sun" cx="40%" cy="40%" r="65%"><stop offset="0" stopColor="#FFE9A8" /><stop offset="1" stopColor="#F4A93D" /></radialGradient>
        <linearGradient id="wi-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d5e1ea" /></linearGradient>
        <linearGradient id="wi-cloud-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9b6c2" /><stop offset="1" stopColor="#6d7c89" /></linearGradient>
      </defs>
      {k === "sun" && <Sun r={9} />}
      {k === "partly" && <><Sun cx={18} cy={17} r={7} /><Cloud dy={2} /></>}
      {k === "cloud" && <Cloud dy={-3} />}
      {k === "fog" && <><Cloud dy={-6} /><g stroke="#93A89C" strokeWidth="2.2" strokeLinecap="round"><line x1="10" y1="37" x2="38" y2="37" /><line x1="14" y1="42" x2="34" y2="42" /></g></>}
      {k === "drizzle" && <><Cloud dy={-5} /><Drops n={3} len={3} /></>}
      {k === "rain" && <><Cloud dy={-5} dark /><Drops n={4} len={6} /></>}
      {k === "snow" && <><Cloud dy={-5} /><g fill="#cfe6ff" stroke="#60A5FA" strokeWidth=".8">{[17, 24, 31].map((x, i) => <circle key={x} cx={x} cy={40 + (i % 2) * 3} r="2.2" />)}</g></>}
      {k === "storm" && <><Cloud dy={-5} dark /><path d="M25 33l-5 8h4l-2 6 7-9h-4l2-5z" fill="#F4C95D" stroke="#b7791f" strokeWidth=".6" strokeLinejoin="round" /></>}
    </svg>
  );
}
