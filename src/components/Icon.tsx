const ICONS: Record<string, string> = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z", prices: "M3 17l6-6 4 4 8-8 M15 7h6v6",
  ai: "M12 2a4 4 0 0 1 4 4v1h1a3 3 0 0 1 0 6h-1v1a4 4 0 0 1-8 0v-1H7a3 3 0 0 1 0-6h1V6a4 4 0 0 1 4-4z M9 10h.01 M15 10h.01",
  calc: "M5 3h14v18H5z M8 7h8 M8 12h2 M14 12h2 M8 16h2 M14 16h2", forecast: "M3 3v18h18 M7 14l4-4 3 3 5-6 M17 7h2v2",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z M9 4v14 M15 6v14",
  market: "M3 9l2-5h14l2 5 M4 9v11h16V9 M3 9q2 4 4.5 0 2.5 4 4.5 0 2.5 4 4.5 0 2.5 4 4.5 0", match: "M16 11a4 4 0 1 0-8 0 M2 21a10 10 0 0 1 20 0 M19 3l2 2-4 4",
  logistics: "M1 7h13v10H1z M14 10h4l3 3v4h-7z M5 20a2 2 0 1 0 0-.1 M17 20a2 2 0 1 0 0-.1",
  quality: "M3 7V4h3 M18 4h3v3 M21 17v3h-3 M6 20H3v-3 M12 8a4 4 0 1 0 .1 0", farm: "M12 21v-9 M12 14C6 15 4 10 4 8c6 0 8 2 8 6 M12 11c0-6 3-8 8-8 0 6-3 8-8 8",
  weather: "M17 18a5 5 0 0 0-1-9.9A7 7 0 1 0 6 18z M8 21l1-2 M12 21l1-2 M16 21l1-2",
  auction: "M14 4l6 6 M4 20l8-8 M10 6l8 8 M12 2l10 10 M2 22h8", waste: "M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15 M10 11v6 M14 11v6",
  trace: "M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h2v2 M19 15h2 M15 19h2v2 M19 19h2v2", notify: "M18 16V11a6 6 0 0 0-12 0v5l-2 2h16z M10 21h4",
  analytics: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2", impact: "M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z", bot: "M22 2 11 13 M22 2l-7 20-4-9-9-4z",
  admin: "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z M9 12l2 2 4-4", about: "M12 2a10 10 0 1 0 .1 0 M12 11v6 M12 7v.1",
  auth: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4 M10 17l5-5-5-5 M15 12H3", menu: "M3 6h18 M3 12h18 M3 18h18",
  sun: "M12 4V2 M12 22v-2 M4 12H2 M22 12h-2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5 M12 8a4 4 0 1 0 .1 0",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z", download: "M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4", x: "M6 6l12 12 M18 6 6 18",
  upload: "M12 21V9 M7 14l5-5 5 5 M4 7V3h16v4", refresh: "M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7", leaf: "M5 20C1 10 9 3 21 3c1 12-6 19-14 15 M4 21l11-12",
  qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M6 6h1 M17 6h1 M6 17h1 M14 14h3v3 M20 14v1 M14 20h1 M17 18v3h4v-3",
  arrowRight: "M5 12h14 M13 6l6 6-6 6", external: "M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6", caretUp: "M6 15l6-6 6 6", caretDown: "M6 9l6 6 6-6",
  lock: "M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3 M12 15v2", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  heart: "M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z", flag: "M5 21V4 M5 4h11l-2 4 2 4H5",
  camera: "M3 8h4l2-3h6l2 3h4v12H3z M12 10a4 4 0 1 0 .1 0", image: "M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15 9h.01",
  mic: "M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v4",
  check: "M5 12l5 5 9-10", checkCircle: "M12 2a10 10 0 1 0 .1 0 M7.5 12l3 3 6-6", xCircle: "M12 2a10 10 0 1 0 .1 0 M9 9l6 6 M15 9l-6 6",
  alert: "M12 3l10 18H2z M12 10v5 M12 18v.01", snow: "M12 2v20 M4 7l16 10 M20 7 4 17 M9 3l3 2 3-2 M9 21l3-2 3 2",
  flame: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z", wind: "M3 8h12a3 3 0 1 0-3-3 M3 12h17a3 3 0 1 1-3 3 M3 16h8",
  drop: "M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12z", rain: "M17 15a5 5 0 0 0-1-9.9A7 7 0 1 0 6 15z M8 19l-1 3 M12 19l-1 3 M16 19l-1 3",
  pin: "M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z M12 7a3 3 0 1 0 .1 0", handshake: "M2 12l4-4 4 2 4-3 4 3 4 2 M6 8l-4 8 4 3 3-2 M18 8l4 8-4 3-3-2 M9 17l2 2 2-2 2 2",
  trendUp: "M3 17l6-6 4 4 8-8 M15 7h6v6", trendDown: "M3 7l6 6 4-4 8 8 M15 17h6v-6", box: "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
  chat: "M4 4h16v12H8l-4 4z M8 9h8 M8 12h5", folder: "M3 6h6l2 2h10v11H3z", trash: "M3 6h18 M8 6V4h8v2 M6 6l1 15h10l1-15",
  snowflake: "M12 2v20 M3.3 7l17.4 10 M20.7 7 3.3 17", thermo: "M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0z M12 9v7", leafSm: "M5 20C1 10 9 3 21 3c1 12-6 19-14 15",
  truck: "M1 7h13v10H1z M14 10h4l3 3v4h-7z M5 20a2 2 0 1 0 0-.1 M17 20a2 2 0 1 0 0-.1", users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M1 21a8 8 0 0 1 16 0 M17 3a4 4 0 0 1 0 8 M23 21a8 8 0 0 0-5-7.4",
  shield: "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z", eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z M12 9a3 3 0 1 0 .1 0", code: "M8 6l-6 6 6 6 M16 6l6 6-6 6", server: "M3 4h18v6H3z M3 14h18v6H3z M7 7h.01 M7 17h.01",

};

const FILLED = new Set(["star", "heart", "drop"]);

export function Icon({ name, className = "i", filled, size, color }: { name: string; className?: string; filled?: boolean; size?: number; color?: string }) {
  const fillOn = filled ?? false;
  return (
    <svg className={className} width={size} height={size} style={color ? { color } : undefined} viewBox="0 0 24 24" fill={fillOn && FILLED.has(name) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] ?? ""} />
    </svg>
  );
}
