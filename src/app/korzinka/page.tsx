import type { Metadata } from "next";
import { Kpi, PageHeader } from "@/components/ui";
import { BarChart, RangeChart } from "@/components/charts";
import { ProductIcon } from "@/components/ProductIcon";
import { products } from "@/data/products";
import { getDb } from "@/server/db";
import { getKorzinka, produceIndex } from "@/server/korzinka";
import { wholesaleIn } from "@/server/market";
import { fmt } from "@/lib/format";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Korzinka narxlari" };
export const dynamic = "force-dynamic";

const d = (s: string) => s.split("-").reverse().join(".");

export default async function Page() {
  const [kz, db] = await Promise.all([getKorzinka(), getDb()]);
  const idx = produceIndex(kz);
  const disc = kz.superPrices.filter((p) => p.price && p.old && p.old > p.price);
  const avgDisc = disc.length ? disc.reduce((s, p) => s + (1 - p.price! / p.old!), 0) / disc.length : 0;
  const names = [...new Set(kz.produce.flatMap((c) => c.items.map((i) => i.uz)))];

  return (
    <>
      <PageHeader kicker="Supermarket narxlari · haqiqiy ma’lumot" title="Korzinka narxlari"
        actions={<>{kz.live ? <span className="pill ok"><i className="dot" />Jonli · korzinka.uz</span> : <span className="pill warn">Saqlangan nusxa</span>}<a className="btn" href={kz.source} target="_blank" rel="noreferrer">Manba <Icon name="external" size={14} /></a></>}>
        Korzinka.uz ochiq katalogidan avtomatik olinadi (1 soat kesh). Chakana narxni ulgurji narx bilan solishtirib, dehqon va iste’molchi orasidagi ustamani ko‘ring.
      </PageHeader>
      <div className="grid g4">
        <Kpi hl label="Hafta super narxlari" value={kz.superPrices.length} sub={kz.period ? `${d(kz.period.from)} – ${d(kz.period.to)}` : kz.catalog.title} />
        <Kpi label="O‘rtacha chegirma" value={`${(avgDisc * 100).toFixed(0)}%`} sub={`${disc.length} ta mahsulotda narx tushgan`} />
        <Kpi label="Hududiy kataloglar" value={kz.produce.length} sub="meva-sabzavot narxlari" />
        <Kpi label="Yangilangan" value={new Date(kz.fetchedAt).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })} sub={new Date(kz.fetchedAt).toLocaleDateString("uz-UZ")} />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="ch"><h3>Eng katta chegirmalar, %</h3><span className="pill ok">REAL · jonli</span></div>
        <div className="chart">
          <BarChart h={280} yfmt={(v) => `${v.toFixed(0)}%`} items={[...disc].sort((a, b) => b.old! / b.price! - a.old! / a.price!).slice(0, 12).map((p) => { const v = (1 - p.price! / p.old!) * 100; return { label: p.uz.split(" ").slice(0, 2).join(" "), v, color: v >= 30 ? "#c9303a" : v >= 25 ? "#e0573a" : v >= 20 ? "#f0a83c" : "#f4c95d", sub: `${fmt(p.price)} ← ${fmt(p.old)} so‘m` }; })} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="ch"><h3>Narx diapazoni filiallar bo‘yicha, so‘m/kg</h3><span className="pill ok">REAL</span></div>
        <div className="chart"><RangeChart items={idx.map((x, i) => ({ label: products.find((p) => p.id === x.product)?.name ?? x.product, min: x.min, median: x.median, max: x.max, color: ["var(--accent)", "var(--gold)", "var(--info)", "var(--bad)"][i % 4], icon: <ProductIcon id={x.product} size={24} /> }))} /></div>
        <h3 style={{ marginTop: 16 }}>Ulgurji va chakana narx farqi</h3>
        <div className="tw">
          <table>
            <thead><tr><th>Mahsulot</th><th>Korzinka’dagi nomi</th><th className="r">Min</th><th className="r">Mediana</th><th className="r">Max</th><th className="r">Ulgurji (Navoiy) <span className="pill demo">Tez kunda</span></th><th className="r">Ustama</th></tr></thead>
            <tbody>
              {idx.map((k) => {
                const w = wholesaleIn(db.prices, k.product, "NV")?.v ?? 0;
                return (
                  <tr key={k.product}>
                    <td><span className="row" style={{ gap: 8, alignItems: "center" }}><ProductIcon id={k.product} size={22} />{products.find((p) => p.id === k.product)?.name}</span></td>
                    <td className="small muted">{k.name}{k.perKgNote && <div>1 kg ga qayta hisoblangan</div>}</td>
                    <td className="r">{fmt(k.min)}</td><td className="r"><b>{fmt(k.median)}</b></td><td className="r">{fmt(k.max)}</td>
                    <td className="r">{fmt(w)}</td><td className="r up">{w ? `+${(((k.median - w) / w) * 100).toFixed(0)}%` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="note">Sabzi, olma va uzum hozirgi Korzinka kataloglarida yo‘q, shuning uchun ro‘yxatda chiqmaydi.</p>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Meva-sabzavot narxlari kataloglar bo‘yicha (so‘m)</h3>
        <div className="tw">
          <table>
            <thead><tr><th>Katalog</th>{names.map((n) => <th key={n} className="r small">{n}</th>)}</tr></thead>
            <tbody>
              {kz.produce.map((c) => (
                <tr key={c.group}><td className="mono small">#{c.catalog}</td>{names.map((n) => <td key={n} className="r">{fmt(c.items.find((i) => i.uz === n)?.price ?? null)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2 style={{ margin: "22px 0 12px" }}>Hafta super narxlari</h2>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 12 }}>
        {kz.superPrices.map((p) => (
          <div key={p.id} className="card" style={{ padding: 12 }}>
            {p.img && <img src={p.img} alt="" loading="lazy" style={{ width: "100%", height: 110, objectFit: "contain" }} />}
            <div className="small" style={{ minHeight: 38, marginTop: 6 }}>{p.uz}</div>
            <div className="row" style={{ gap: 8, alignItems: "baseline" }}>
              <b className="mono" style={{ fontSize: 18 }}>{fmt(p.price)}</b>
              {p.old && p.price && p.old > p.price && <s className="small muted">{fmt(p.old)}</s>}
              <span className="small muted">so‘m/{p.unit}</span>
            </div>
            <div className="row" style={{ gap: 4, marginTop: 6 }}>
              {p.tag && <span className={`pill ${p.tag.includes("%") ? "bad" : "ok"}`}>{p.tag}</span>}
              {p.promo.map((x) => <span key={x} className="pill">{x}</span>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
