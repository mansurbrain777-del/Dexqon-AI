import type { ReactNode } from "react";

/** Mahsulotlar uchun rangli SVG illyustratsiyalar (emoji o‘rniga) — 48×48 grid, gradient + soya */
const ART: Record<string, ReactNode> = {
  tomato: (
    <>
      <defs>
        <radialGradient id="pi-tomato" cx="38%" cy="35%" r="70%"><stop offset="0" stopColor="#ff7a5c" /><stop offset=".55" stopColor="#e0402a" /><stop offset="1" stopColor="#a8231a" /></radialGradient>
      </defs>
      <ellipse cx="24" cy="44" rx="13" ry="2" fill="#000" opacity=".18" />
      <path d="M24 12c9.5 0 17 6.6 17 15.2C41 36 33.4 42 24 42S7 36 7 27.2C7 18.6 14.5 12 24 12z" fill="url(#pi-tomato)" />
      <path d="M15 19c-2 2.5-3 5-3 7.5" stroke="#fff" strokeOpacity=".45" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M24 15l-5.5-2.5 3.8.2L19 9.5l4 2.6L24 8l1 4.1 4-2.6-3.3 3.2 3.8-.2z" fill="#3f8f3a" stroke="#2c6b28" strokeWidth=".8" strokeLinejoin="round" />
      <path d="M24 11V6.5" stroke="#2c6b28" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  potato: (
    <>
      <defs>
        <radialGradient id="pi-potato" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#e9c98e" /><stop offset=".6" stopColor="#c99a55" /><stop offset="1" stopColor="#8f6430" /></radialGradient>
      </defs>
      <ellipse cx="24" cy="43" rx="15" ry="2" fill="#000" opacity=".18" />
      <path d="M9 26c0-8 6.5-14 15.5-14C34 12 40 17 40 24.5 40 33 33.5 40 23.5 40 14.5 40 9 34 9 26z" fill="url(#pi-potato)" />
      {[[17, 22], [28, 19], [32, 30], [20, 32], [25, 26]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.4" ry="1" fill="#7a5228" opacity=".7" />)}
      <path d="M14 20c1.5-2.5 4-4 7-4.5" stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  onion: (
    <>
      <defs>
        <linearGradient id="pi-onion" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3c27a" /><stop offset=".6" stopColor="#d98b3a" /><stop offset="1" stopColor="#a35a1f" /></linearGradient>
      </defs>
      <ellipse cx="24" cy="44" rx="11" ry="2" fill="#000" opacity=".18" />
      <path d="M24 9c2 5 13 9 13 20 0 7.5-5.8 12.5-13 12.5S11 36.5 11 29C11 18 22 14 24 9z" fill="url(#pi-onion)" />
      <path d="M24 12c-2.5 6-6.5 11-6.5 18M24 12c2.5 6 6.5 11 6.5 18M24 12v29" stroke="#a35a1f" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
      <path d="M21 41.5l1.5 2.5M24 41.5v3M27 41.5l-1.5 2.5" stroke="#e8d9b8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24 9V4" stroke="#6aa24a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  cucumber: (
    <>
      <defs>
        <linearGradient id="pi-cucumber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc55a" /><stop offset=".5" stopColor="#3f8f3a" /><stop offset="1" stopColor="#24602a" /></linearGradient>
      </defs>
      <ellipse cx="24" cy="42" rx="17" ry="2" fill="#000" opacity=".18" />
      <rect x="5" y="17" width="38" height="16" rx="8" transform="rotate(-18 24 25)" fill="url(#pi-cucumber)" />
      {[[13, 30], [19, 27], [25, 24.5], [31, 22], [37, 19.5], [16, 24], [28, 20], [22, 31]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" fill="#d6f2b8" opacity=".85" />)}
      <path d="M10 23.5c8-3 18-6.5 27-9" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 16.5l3-1.5" stroke="#5a3d1f" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  carrot: (
    <>
      <defs>
        <linearGradient id="pi-carrot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffa348" /><stop offset="1" stopColor="#e26a12" /></linearGradient>
      </defs>
      <ellipse cx="24" cy="44" rx="10" ry="1.8" fill="#000" opacity=".15" />
      <path d="M17 15c4-2.5 10-2.5 14 0L25.5 42c-.5 2-2.5 2-3 0z" fill="url(#pi-carrot)" />
      <path d="M19.5 21h4M21 27h4.5M22 33h3" stroke="#b5520c" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24 14c-1-4-4-7-7-8M24 14c0-4.5 1-8 2.5-10M24 14c1.5-3.5 4.5-6 8-6.5" stroke="#3f8f3a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </>
  ),
  apple: (
    <>
      <defs>
        <radialGradient id="pi-apple" cx="35%" cy="35%" r="75%"><stop offset="0" stopColor="#ff6b6b" /><stop offset=".55" stopColor="#d42d3a" /><stop offset="1" stopColor="#8e1622" /></radialGradient>
      </defs>
      <ellipse cx="24" cy="44" rx="13" ry="2" fill="#000" opacity=".18" />
      <path d="M24 16c-4-3.5-14-3-15.5 7C7 33 14 42 19 42c2.5 0 3.5-1 5-1s2.5 1 5 1c5 0 12-9 10.5-19C38 13 28 12.5 24 16z" fill="url(#pi-apple)" />
      <path d="M14.5 22c.5-2.5 2-4.5 4.5-5.5" stroke="#fff" strokeOpacity=".5" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M24 16c0-3.5 1-6 3-8" stroke="#5a3d1f" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M26.5 10.5c3-3 7-3 9-1.5-2 3-6 3.5-9 1.5z" fill="#4f9a3c" />
    </>
  ),
  grape: (
    <>
      <defs>
        <radialGradient id="pi-grape" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#b48cf0" /><stop offset=".6" stopColor="#7a3fc4" /><stop offset="1" stopColor="#4a1f86" /></radialGradient>
      </defs>
      <ellipse cx="24" cy="45" rx="8" ry="1.6" fill="#000" opacity=".15" />
      {[[17, 17], [24, 16], [31, 17], [14, 23], [20.5, 23.5], [27.5, 23.5], [34, 23], [17, 30], [24, 30], [31, 30], [20.5, 36.5], [27.5, 36.5], [24, 42]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="4.1" fill="url(#pi-grape)" />
          <circle cx={x - 1.3} cy={y - 1.4} r="1" fill="#fff" opacity=".45" />
        </g>
      ))}
      <path d="M24 12V6" stroke="#5a3d1f" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M24 8c3-3 7-3.5 10-2-2.5 3-6.5 3.5-10 2z" fill="#4f9a3c" />
    </>
  ),
};

export function ProductIcon({ id, size = 22, className = "" }: { id: string; size?: number; className?: string }) {
  return (
    <svg className={`pi ${className}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0, verticalAlign: "middle" }}>
      {ART[id] ?? <circle cx="24" cy="24" r="16" fill="var(--accent)" />}
    </svg>
  );
}
