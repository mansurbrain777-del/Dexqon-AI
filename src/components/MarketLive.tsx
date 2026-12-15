"use client";
import { useState } from "react";
import { BarChart, LineChart, RangeChart } from "@/components/charts";
import { ProductIcon } from "@/components/ProductIcon";
import { Kpi, Skeleton } from "@/components/ui";
import { products } from "@/data/products";
import type { KData, KHist, KProduce } from "@/server/korzinka";
import { useApi } from "@/lib/useApi";
import { fmt } from "@/lib/format";

type Live = KData & { index: KProduce[]; history: KHist[] };
const COLORS = ["var(--accent)", "var(--gold)", "var(--info)", "var(--bad)", "#a78bfa", "#34d399", "#f472b6"];
const pn = (id: string) => products.find((p) => p.id === id)?.name ?? id;
const RE: Record<string, RegExp> = { tomato: /pomidor/i, cucumber: /bodring/i, onion: /piyoz/i, potato: /kartoshka/i, carrot: /sabzi/i, apple: /olma/i, grape: /uzum/i };

/** Haqiqiy bozor analitikasi — korzinka.uz jonli narxlari va soatlik tarix asosida */
export function MarketLive({ mode = "full" }: { mode?: "full" | "history" }) {
  const { data: d, loading } = useApi<Live>("/api/korzinka");
  const [sel, setSel] = useState("tomato");
  if (loading && !d) return <Skeleton h={300} />;
  if (!d) return <div className="callout warn">Korzinka ma’lumotlari yuklanmadi.</div>;

  const hist = d.history;
  const disc = d.superPrices.filter((p) => p.price && p.old && p.old > p.price).map((p) => (1 - p.price! / p.old!) * 100);
  const buckets: [string, number][] = [["<15%", 0], ["15–20%", 0], ["20–25%", 0], ["25–30%", 0], ["30%+", 0]];
  for (const x of disc) buckets[x < 15 ? 0 : x < 20 ? 1 : x < 25 ? 2 : x < 30 ? 3 : 4][1]++;
  const spread = d.index.map((k) => ({ k, pct: ((k.max - k.min) / k.min) * 100 }));
  const maxSpread = spread.length ? spread.reduce((m, s) => (s.pct > m.pct ? s : m), spread[0]) : null;
  const sk = d.index.find((k) => k.product === sel) ?? d.index[0];
  const perCat = sk
    ? d.produce
        .map((c) => {
          const it = c.items.find((i) => RE[sk.product].test(i.uz));
          const pack = it?.uz.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
          return { label: `#${c.catalog}`, v: it?.price ? Math.round(it.price / (pack ? parseFloat(pack[1].replace(",", ".")) || 1 : 1)) : 0 };
        })
        .filter((x) => x.v)
    : [];
  const trend = (id: KProduce["product"]) => {
    const pts = hist.filter((h) => h.m[id]);
    if (pts.length < 2) return null;
    const a = pts[0].m[id]!, b = pts[pts.length - 1].m[id]!;
    return ((b - a) / a) * 100;
  };

  const head = (
    <div className="ch" style={{ marginBottom: 10 }}>
      <div><div className="kicker">Bozor analitikasi</div><h2>Haqiqiy chakana narxlar</h2></div>
      <div className="row">
        <span className="pill ok">REAL · korzinka.uz</span>
        {d.live ? <span className="pill ok"><i className="dot" />jonli</span> : <span className="pill warn">saqlangan nusxa</span>}
        <span className="pill">yangilangan {new Date(d.fetchedAt).toLocaleString("uz-UZ")}</span>
      </div>
    </div>
  );

  const historyCard = (
    <div className="card">
      <div className="ch"><h3>Narx tarixi (soatlik o‘lchovlar)</h3><span className="pill">{hist.length} ta o‘lchov</span></div>
      {hist.length > 1 ? (
        <>
          <div className="chart">
            <LineChart h={240} series={d.index.map((k, i) => ({ data: hist.filter((h) => h.m[k.product]).map((h) => ({ t: new Date(h.t).getTime(), v: h.m[k.product]! })), color: COLORS[i % COLORS.length], endDot: true }))} />
          </div>
          <div className="legend">
            {d.index.map((k, i) => {
              const t = trend(k.product);
              return <span key={k.product}><i style={{ background: COLORS[i % COLORS.length] }} />{pn(k.product)} {t != null && <b className={t >= 0 ? "up" : "down"}>{t >= 0 ? "+" : ""}{t.toFixed(1)}%</b>}</span>;
            })}
          </div>
        </>
      ) : (
        <div className="callout">Tarix yig‘ilmoqda: server har soatda korzinka.uz narxlarini saqlaydi. Ikkinchi o‘lchovdan keyin dinamika grafigi chiqadi.</div>
      )}
      <p className="note">Prognoz modeli uchun kamida 30 kunlik haqiqiy tarix kerak — shungacha prognoz modeli DEMO tarixda ishlaydi.</p>
    </div>
  );
  if (mode === "history") return <div style={{ marginBottom: 14 }}>{head}{historyCard}</div>;

  return (
    <section style={{ marginBottom: 22 }}>
      {head}
      <div className="grid g4">
        <Kpi hl label="Aksiyadagi mahsulotlar" value={d.superPrices.length} sub={d.period ? `${d.period.from.split("-").reverse().join(".")} – ${d.period.to.split("-").reverse().join(".")}` : "hafta super narxlari"} />
        <Kpi label="O‘rtacha chegirma" value={`${disc.length ? (disc.reduce((s, x) => s + x, 0) / disc.length).toFixed(1) : 0}%`} sub={`maks. ${disc.length ? Math.max(...disc).toFixed(0) : 0}%`} />
        <Kpi label="Filiallar orasidagi eng katta farq" value={maxSpread ? `${maxSpread.pct.toFixed(0)}%` : "—"} sub={maxSpread ? `${pn(maxSpread.k.product)}: ${fmt(maxSpread.k.min)}–${fmt(maxSpread.k.max)}` : ""} />
        <Kpi label="Hududiy kataloglar" value={d.produce.length} sub={`${hist.length} ta soatlik o‘lchov`} />
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>Mahsulotlar: o‘rtacha narx va diapazon, so‘m/kg</h3>
          <div className="chart"><RangeChart items={d.index.map((k, i) => ({ label: pn(k.product), min: k.min, median: k.median, max: k.max, color: COLORS[i % COLORS.length], icon: <ProductIcon id={k.product} size={24} /> }))} /></div>
          <div className="legend"><span><i style={{ background: "var(--muted)", width: 8, height: 8, borderRadius: 8 }} />eng arzon / eng qimmat filial</span><span><i style={{ background: "var(--accent)", width: 12, height: 12, borderRadius: 12 }} />mediana</span></div>
          <div className="tw">
            <table>
              <thead><tr><th>Mahsulot</th><th className="r">Min</th><th className="r">Mediana</th><th className="r">Max</th><th className="r">Farq</th></tr></thead>
              <tbody>
                {spread.map(({ k, pct }) => (
                  <tr key={k.product}>
                    <td><span className="row" style={{ gap: 6, alignItems: "center" }}><ProductIcon id={k.product} size={18} />{pn(k.product)}</span></td>
                    <td className="r">{fmt(k.min)}</td><td className="r"><b>{fmt(k.median)}</b></td><td className="r">{fmt(k.max)}</td><td className="r">{pct.toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="ch">
            <h3>Kataloglar bo‘yicha narx, so‘m/kg</h3>
            <select value={sel} onChange={(e) => setSel(e.target.value)} style={{ width: "auto" }} aria-label="Mahsulot">
              {d.index.map((k) => <option key={k.product} value={k.product}>{pn(k.product)}</option>)}
            </select>
          </div>
          <div className="chart"><BarChart h={250} items={perCat.map((x) => ({ ...x, color: sk && x.v === sk.min ? "var(--accent)" : sk && x.v === sk.max ? "var(--bad)" : "var(--info)" }))} /></div>
          <p className="note">Yashil — eng arzon, qizil — eng qimmat katalog. Dehqon uchun: narx yuqori hududlarga yetkazib berish foydaliroq.</p>
        </div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>Chegirmalar taqsimoti (hafta super narxlari)</h3>
          <div className="chart"><BarChart h={220} yfmt={(v) => v.toFixed(0)} items={buckets.map(([label, v], i) => ({ label, v, color: ["#f4c95d", "#f0a83c", "#ea7f3a", "#e0573a", "#c9303a"][i] }))} /></div>
          <p className="note">{disc.length} ta mahsulotda narx tushirilgan, qolgan {d.superPrices.length - disc.length} tasida «2-si bepul» kabi aksiyalar.</p>
        </div>
        {historyCard}
      </div>
    </section>
  );
}
