import Link from "next/link";
import { Hero } from "@/components/Hero";
import { BarChart, LineChart } from "@/components/charts";
import { DemoPill, Kpi } from "@/components/ui";
import { ProductIcon } from "@/components/ProductIcon";
import { products } from "@/data/products";
import { DEMO_DATE } from "@/data/market";
import { fmt, isStale } from "@/lib/format";
import { getDb } from "@/server/db";
import { wholesaleIn } from "@/server/market";
import { getKorzinka, korzinkaHistory, produceIndex } from "@/server/korzinka";
import { Icon } from "@/components/Icon";

const COLORS = ["var(--accent)", "var(--gold)", "var(--info)", "var(--bad)", "#a78bfa", "#34d399", "#f472b6"];

export const dynamic = "force-dynamic";

export default async function Home() {
  const [db, kz] = await Promise.all([getDb(), getKorzinka()]);
  const hist = await korzinkaHistory();
  const kIdx = produceIndex(kz);
  const kTomato = kIdx.find((x) => x.product === "tomato");
  const deals = [...kz.superPrices].filter((p) => p.price && p.old && p.old > p.price).sort((a, b) => b.old! / b.price! - a.old! / a.price!).slice(0, 8);
  const tomato = db.prices.filter((p) => p.product === "tomato" && p.verified && !isStale(p.updated));
  const farm = Math.round(6000 * 0.62 / 50) * 50;
  const wholesale = wholesaleIn(db.prices, "tomato", "NV")?.v ?? 6000;
  const shop = kTomato?.median ?? tomato.filter((p) => p.type === "retail").sort((a, b) => b.price - a.price)[0]?.price ?? 11000;
  const live = db.prices.filter((p) => p.verified && !isStale(p.updated)).length;
  const ticker = products.map((p) => {
    const w = wholesaleIn(db.prices, p.id, "NV");
    const row = db.prices.find((x) => x.product === p.id && x.source === "s1");
    const ch = row ? (row.price / row.prev - 1) * 100 : 0;
    return { id: p.id, label: p.name, v: w?.v ?? 0, ch };
  });

  return (
    <>
      <Hero prices={[farm, wholesale, shop]} kg={300} />
      <div className="priceTicker" aria-label="Narxlar lentasi (demo)">
        <div className="track">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i}>{i % ticker.length === 0 && <DemoPill>DEMO</DemoPill>} <ProductIcon id={t.id} size={18} /> {t.label} {fmt(t.v)} <span className={t.ch >= 0 ? "up" : "down"}><Icon name={t.ch >= 0 ? "caretUp" : "caretDown"} size={12} /> {Math.abs(t.ch).toFixed(1)}%</span></span>
          ))}
        </div>
      </div>

      <div className="grid g4" style={{ marginTop: 10 }}>
        <Kpi hl label={<>Korzinka narxlari <span className="pill ok">REAL</span></>} value={kz.superPrices.length + kz.produce.reduce((n, c) => n + c.items.length, 0)} sub={`${kz.live ? "jonli API" : "saqlangan nusxa"} · ${new Date(kz.fetchedAt).toLocaleString("uz-UZ")}`} />
        <Kpi label={<>Tasdiqlangan narxlar <DemoPill>DEMO</DemoPill></>} value={live} sub={`${db.prices.length} ta yozuvdan · 72 soatdan eski narx hisobga olinmaydi`} />
        <Kpi label={<>Faol e’lonlar <DemoPill>DEMO</DemoPill></>} value={db.listings.filter((l) => l.status === "active").length} sub="Marketplace · vositachisiz" />
        <Kpi label={<>Platforma sanasi <DemoPill /></>} value={DEMO_DATE.toLocaleDateString("uz-UZ")} sub="Ulgurji narx, e’lon, buyurtmalar — namoyish uchun" />
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <div className="ch">
            <div><div className="kicker">Jonli grafik · <span className="pill ok">REAL · korzinka.uz</span></div><h3>{hist.length > 1 ? "Korzinka chakana narxi dinamikasi, so‘m/kg" : "Korzinka chakana narxi hozir, so‘m/kg"}</h3></div>
            <Link className="btn sm" href="/korzinka">Batafsil <Icon name="arrowRight" size={14} /></Link>
          </div>
          <div className="chart">
            {hist.length > 1 ? (
              <LineChart yfmt={(v) => fmt(v)}
                series={kIdx.map((k, i) => ({ data: hist.filter((h) => h.m[k.product]).map((h) => ({ t: new Date(h.t).getTime(), v: h.m[k.product]! })), color: COLORS[i % COLORS.length], endDot: true }))} />
            ) : (
              <BarChart h={280} items={kIdx.map((k, i) => ({ label: products.find((p) => p.id === k.product)?.name ?? k.product, v: k.median, color: COLORS[i % COLORS.length], icon: <ProductIcon id={k.product} size={24} />, sub: `${fmt(k.min)}–${fmt(k.max)} so‘m` }))} />
            )}
          </div>
          <div className="legend">{kIdx.map((k, i) => <span key={k.product}><i style={{ background: COLORS[i % COLORS.length] }} />{products.find((p) => p.id === k.product)?.name} · {fmt(k.median)}</span>)}</div>
          <p className="note">Har soatda korzinka.uz dan avtomatik yangilanadi · {hist.length} ta o‘lchov · oxirgisi {new Date(kz.fetchedAt).toLocaleString("uz-UZ")}</p>
        </div>
        <div className="card">
          <div className="ch"><div><div className="kicker">Bugungi ulgurji · <DemoPill>DEMO</DemoPill></div><h3>Navoiy ulgurji bozori, so‘m/kg</h3></div><Link className="btn sm" href="/narxlar">Barchasi <Icon name="arrowRight" size={14} /></Link></div>
          <div className="tw">
            <table>
              <thead><tr><th>Mahsulot</th><th className="r">Narx</th><th className="r">O‘zgarish</th><th>Holat</th></tr></thead>
              <tbody>
                {ticker.map((t) => (
                  <tr key={t.id}><td><span className="row" style={{ gap: 8, alignItems: "center" }}><ProductIcon id={t.id} size={20} />{t.label}</span></td><td className="r">{fmt(t.v)}</td><td className={`r ${t.ch >= 0 ? "up" : "down"}`}>{t.ch >= 0 ? "+" : ""}{t.ch.toFixed(1)}%</td><td><span className="pill demo">Tez kunda</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="ch">
          <div>
            <div className="kicker">Supermarket chakana narxi · <span className="pill ok">REAL · korzinka.uz</span> {kz.live ? <span className="pill ok"><i className="dot" />jonli</span> : <span className="pill warn">saqlangan nusxa</span>}</div>
            <h3>Fermadan javongacha: Korzinka narxi va ulgurji narx farqi</h3>
          </div>
          <Link className="btn sm" href="/korzinka">Barcha aksiyalar <Icon name="arrowRight" size={14} /></Link>
        </div>
        <div className="grid g2">
          <div className="tw">
            <table>
              <thead><tr><th>Mahsulot</th><th className="r">Korzinka, so‘m/kg</th><th className="r">Filiallar</th><th className="r">Ulgurji <span className="pill demo">Tez kunda</span></th><th className="r">Ustama</th></tr></thead>
              <tbody>
                {kIdx.map((k) => {
                  const w = ticker.find((t) => t.id === k.product)?.v ?? 0;
                  return (
                    <tr key={k.product}>
                      <td><span className="row" style={{ gap: 8, alignItems: "center" }}><ProductIcon id={k.product} size={20} />{products.find((p) => p.id === k.product)?.name}</span></td>
                      <td className="r"><b>{fmt(k.median)}</b><div className="small muted">{k.min === k.max ? "" : `${fmt(k.min)}–${fmt(k.max)}`}</div></td>
                      <td className="r">{k.stores}</td>
                      <td className="r">{fmt(w)}</td>
                      <td className="r up">{w ? `+${(((k.median - w) / w) * 100).toFixed(0)}%` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="note">Manba: catalog.korzinka.uz ochiq katalogi, {kz.produce.length} ta hududiy katalog. Mediana — filiallar bo‘yicha o‘rtacha narx.</p>
          </div>
          <div>
            <div className="small muted" style={{ marginBottom: 8 }}>Hafta super narxlari{kz.period ? ` · ${kz.period.from.split("-").reverse().join(".")} – ${kz.period.to.split("-").reverse().join(".")}` : ""}</div>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 10 }}>
              {deals.map((p) => (
                <div key={p.id} className="card" style={{ padding: 10 }}>
                  {p.img && <img src={p.img} alt="" loading="lazy" style={{ width: "100%", height: 80, objectFit: "contain" }} />}
                  <div className="small" style={{ minHeight: 34 }}>{p.uz}</div>
                  <div className="row" style={{ gap: 6, alignItems: "baseline" }}><b className="mono">{fmt(p.price)}</b><s className="small muted">{fmt(p.old)}</s></div>
                  {p.tag && <span className="pill bad">{p.tag}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid g3" style={{ marginTop: 14 }}>
        {[
          ["/ai", "AI yordamchi", "“Navoiyda 2 tonna pomidor bor, qayerga sotay?” — sof foyda, transport, xavf bilan javob."],
          ["/xaridorlar", "Xaridor topish", "Bitta xaridorga to‘liq yoki bir nechtasiga bo‘lib sotishni solishtiring."],
          ["/logistika", "Smart logistika", "Transport turi, yoqilg‘i va yuklarni birlashtirib 30% gacha tejash."],
        ].map(([href, t, d]) => (
          <Link key={href} href={href} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="kicker">Tezkor</div><h3>{t}</h3><p className="muted small" style={{ marginTop: 6 }}>{d}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
