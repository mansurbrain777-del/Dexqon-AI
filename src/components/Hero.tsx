"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fmt } from "@/lib/format";
import { WeatherIcon } from "./WeatherIcon";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

type Weather = "sun" | "rain" | "cloud" | "frost";

/** Bosh sahifa hero: 3D zanjir + AI so‘rov paneli + bekatlar (ferma / ulgurji / supermarket) */
export function Hero({ prices, kg }: { prices: [number, number, number]; kg: number }) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [q, setQ] = useState("");
  const [weather, setWeather] = useState<Weather>("sun");
  const [show3d, setShow3d] = useState(true);
  const labels = ["Ferma · tannarx", "Ulgurji bozor", "Supermarket"];
  const margin = prices[2] - prices[0];

  return (
    <section className={`hero ${show3d ? "" : "no3d"}`}>
      {show3d && <div style={{ position: "absolute", inset: 0 }}><HeroScene active={active} kg={kg} weather={weather} /></div>}
      <div className="heroIn">
        <div className="eyebrow"><span className="pulse" />JONLI NARXLAR · AI TAVSIYA</div>
        <h1>Hosilni <span>adolatli</span> narxda soting</h1>
        <p className="lead">Narxlar, xaridorlar, transport va ob-havoni bitta joyda solishtiring. AI eng foydali yo‘lni ko‘rsatadi.</p>
        <form className="askbar" onSubmit={(e) => { e.preventDefault(); router.push(`/ai?q=${encodeURIComponent(q || "Navoiyda 500 kg pomidor bor, qayerga sotay?")}`); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Masalan: Navoiyda 2 tonna pomidor bor, qayerga sotay?" aria-label="AI ga savol" />
          <button className="btn primary" type="submit">So‘rash</button>
        </form>
        <p className="small" style={{ color: "#a9c4b5", marginTop: 12 }}>
          1 kg pomidor: fermada {fmt(prices[0])} → do‘konda {fmt(prices[2])} so‘m. Farq <b style={{ color: "var(--lime)" }}>{fmt(margin)} so‘m</b>.
        </p>
      </div>
      <div className="heroTools">
        {(["sun", "cloud", "rain", "frost"] as Weather[]).map((w) => (
          <button key={w} className="chip" aria-pressed={weather === w} onClick={() => setWeather(w)}><WeatherIcon kind={({ sun: "sun", cloud: "cloud", rain: "rain", frost: "snow" } as const)[w]} size={18} />{{ sun: "Quyosh", cloud: "Bulut", rain: "Yomg‘ir", frost: "Sovuq" }[w]}</button>
        ))}
        <button className="chip" aria-pressed={show3d} onClick={() => setShow3d(!show3d)}>3D</button>
      </div>
      <div className="stations">
        {labels.map((l, i) => (
          <button key={l} className={`station ${active === i ? "on" : ""}`} onClick={() => setActive(i)}>
            <small>{l}</small><b>{fmt(prices[i])} so‘m/kg</b>
          </button>
        ))}
      </div>
    </section>
  );
}
