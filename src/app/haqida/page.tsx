import type { Metadata } from "next";
import Link from "next/link";
import { Kpi, PageHeader } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { productIds } from "@/data/products";
import { getDb } from "@/server/db";
import { fmt } from "@/lib/format";

export const metadata: Metadata = { title: "Loyiha haqida" };
export const dynamic = "force-dynamic";

const PROBLEMS: [string, string, string][] = [
  ["handshake", "Vositachilar", "Dehqon yakuniy narxning atigi 30–40% ini oladi — qolgani vositachilar zanjirida qoladi."],
  ["eye", "Narx ma’lumoti yo‘q", "Qaysi bozorda qancha narx borligini bilmasdan dehqon birinchi taklifga rozi bo‘ladi."],
  ["trash", "Isrof", "Meva-sabzavotning 25–40% i yig‘imdan keyin sovutish va logistika yo‘qligi sababli buziladi."],
  ["truck", "Qimmat logistika", "Kichik partiyalar uchun bo‘sh qaytadigan yuk mashinalari — transport tannarxning katta qismi."],
];
const FEATURES: [string, string, string, string][] = [
  ["/ai", "ai", "AI maslahatchi", "Oddiy tilda savol — eng foydali sotish varianti, sof daromad bilan."],
  ["/prognoz", "forecast", "Narx prognozi", "Mavsumiylik, trend va bayramlarni hisobga olgan OLS model, backtest aniqligi bilan."],
  ["/marketplace", "market", "Marketplace", "Vositachisiz savdo: e’lon, buyurtma, chat, shikoyat."],
  ["/auksion", "auction", "Auksion", "Ochiq savdo, minimal qadam va firibgarlikka qarshi tekshiruvlar."],
  ["/logistika", "truck", "Logistika", "Transport tanlash, yuklarni birlashtirish va kuzatuv."],
  ["/kuzatuv", "trace", "QR kuzatuv", "SHA-256 zanjiri bilan partiyaning to‘liq tarixi."],
  ["/isrof", "leaf", "Isrofga qarshi", "Chegirma, qayta ishlash va xayriya yo‘naltirish."],
  ["/sifat", "camera", "Sifat skaneri", "Kamera orqali A/B/C navni taxminlash."],
];
const SDG: [string, string, string][] = [
  ["1", "Qashshoqlikka barham", "Dehqon daromadi vositachisiz savdo hisobiga oshadi."],
  ["2", "Ochlikka barham", "Kamroq isrof — ko‘proq oziq-ovqat iste’molchiga yetadi."],
  ["8", "Munosib mehnat", "Qishloq xo‘jaligida shaffof bozor va adolatli narx."],
  ["12", "Mas’uliyatli iste’mol", "Isrofni kamaytirish va kuzatiladigan ta’minot zanjiri."],
  ["13", "Iqlim choralari", "Bo‘sh reyslarni kamaytirish — kamroq CO₂."],
];

export default async function Page() {
  const db = await getDb();
  const direct = db.orders.filter((o) => o.direct);
  const savings = direct.reduce((s, o) => s + Math.max(0, (o.price - (o.wholesaleRef ?? o.price)) * o.kg), 0);
  const kg = db.orders.reduce((s, o) => s + o.kg, 0);
  return (
    <>
      <PageHeader kicker="Dehqon Narxi AI" title="Loyiha haqida">
        O‘zbekiston dehqonlari uchun narx shaffofligi, AI tavsiyalar va vositachisiz savdo platformasi. Maqsad — dehqon o‘z mehnatining munosib narxini olishi va hosil isrof bo‘lmasligi.
      </PageHeader>
      <div className="grid g4">
        <Kpi hl label="Vositachisiz tejash" value={fmt(savings)} sub="so‘m, demo buyurtmalar bo‘yicha" />
        <Kpi label="Savdo hajmi" value={`${fmt(kg / 1000)} t`} sub={`${db.orders.length} ta buyurtma`} />
        <Kpi label="Kuzatilayotgan narxlar" value={db.prices.length} sub="14 hudud, 7 mahsulot" />
        <Kpi label="Foydalanuvchilar" value={db.users.length} sub="5 ta rol" />
      </div>

      <h2 style={{ margin: "26px 0 12px" }}>Muammo</h2>
      <div className="grid g4">
        {PROBLEMS.map(([ic, t, d]) => (
          <div key={t} className="card"><Icon name={ic} size={26} color="var(--accent)" /><h3 style={{ marginTop: 8 }}>{t}</h3><p className="small muted">{d}</p></div>
        ))}
      </div>

      <h2 style={{ margin: "26px 0 12px" }}>Yechim</h2>
      <div className="grid g4">
        {FEATURES.map(([h, ic, t, d]) => (
          <Link key={h} href={h} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <Icon name={ic} size={26} color="var(--accent)" /><h3 style={{ marginTop: 8 }}>{t}</h3><p className="small muted">{d}</p>
          </Link>
        ))}
      </div>

      <div className="grid g2" style={{ marginTop: 26 }}>
        <div className="card">
          <h3>Barqaror rivojlanish maqsadlari (BMT SDG)</h3>
          {SDG.map(([n, t, d]) => (
            <div key={n} className="row" style={{ alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--line2)" }}>
              <span className="pill ok mono" style={{ minWidth: 44, justifyContent: "center" }}>SDG {n}</span>
              <div><b>{t}</b><div className="small muted">{d}</div></div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Texnologiyalar</h3>
          <ul className="small" style={{ lineHeight: 1.9, paddingLeft: 18 }}>
            <li>Next.js 15 (App Router) — frontend va backend bitta loyihada</li>
            <li>TypeScript, Zod validatsiya, server-only modullar</li>
            <li>scrypt parollar, HMAC imzolangan sessiya cookie, rate limit</li>
            <li>SHA-256 hash zanjiri (blockchain-ready kuzatuv)</li>
            <li>OLS regressiya: Furye mavsumiylik + trend + bayram omili</li>
            <li>Open-Meteo jonli ob-havo, Three.js 3D sahna</li>
          </ul>
          <h3 style={{ marginTop: 14 }}>Mahsulotlar</h3>
          <div className="row" style={{ marginTop: 8 }}>{productIds.map((p) => <ProductIcon key={p} id={p} size={36} />)}</div>
          <div className="callout warn" style={{ marginTop: 14 }}>Bu demo versiya: narxlar va buyurtmalar namunaviy ma’lumot. Ob-havo — haqiqiy.</div>
        </div>
      </div>
    </>
  );
}
