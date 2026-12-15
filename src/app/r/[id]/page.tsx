import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoPill } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { pname } from "@/data/products";
import { getDb, mutate } from "@/server/db";
import { getKorzinka, produceIndex } from "@/server/korzinka";
import { fmt, rname } from "@/lib/format";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const s = (await getDb()).stalls.find((x) => x.id === id);
  return { title: s ? `${s.market} · ${s.row}-${s.number} rasta` : "Rasta" };
}

const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 60 ? `${m} daqiqa oldin` : m < 1440 ? `${Math.round(m / 60)} soat oldin` : `${Math.round(m / 1440)} kun oldin`;
};

/** QR skanerlanganda ochiladigan ochiq rasta sahifasi */
export default async function StallPublic({ params }: P) {
  const { id } = await params;
  const s = await mutate((db) => {
    const x = db.stalls.find((y) => y.id === id);
    if (x) x.scans += 1;
    return x ? structuredClone(x) : null;
  });
  if (!s) notFound();
  const idx = produceIndex(await getKorzinka());

  return (
    <div style={{ maxWidth: 620, margin: "0 auto" }}>
      <div className="card" style={{ textAlign: "center", padding: 22 }}>
        <div className="kicker">{s.market} · {rname(s.region)}</div>
        <div className="row" style={{ justifyContent: "center", gap: 10, margin: "10px 0" }}>
          <span className="pill ok" style={{ fontSize: 15, padding: "6px 14px" }}>{s.row}-qator · {s.number}-rasta</span>
          {s.demo && <DemoPill />}
        </div>
        <h1 style={{ margin: "4px 0" }}>{s.seller}</h1>
        <p className="muted small">Narxlar yangilangan: {ago(s.updated)} · {s.scans} marta ko‘rilgan</p>
        {s.phone && <a className="btn primary" style={{ marginTop: 10 }} href={`tel:${s.phone}`}><Icon name="chat" />Qo‘ng‘iroq: {s.phone}</a>}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Bugungi narxlar</h3>
        {s.items.map((it) => {
          const k = idx.find((x) => x.product === it.product);
          const diff = k ? ((it.price - k.median) / k.median) * 100 : null;
          return (
            <div key={it.product} className="row" style={{ alignItems: "center", gap: 14, padding: "14px 0", borderBottom: "1px solid var(--line2)", opacity: it.inStock ? 1 : 0.5 }}>
              <ProductIcon id={it.product} size={44} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 16 }}>{pname(it.product)}</b> <span className="pill">Nav {it.grade}</span>
                {!it.inStock && <span className="pill warn" style={{ marginLeft: 6 }}>tugagan</span>}
                {diff != null && (
                  <div className="small" style={{ marginTop: 4 }}>
                    Korzinka’da {fmt(k!.median)} so‘m —{" "}
                    <b className={diff <= 0 ? "up" : "down"}>{diff <= 0 ? `bu yerda ${Math.abs(diff).toFixed(0)}% arzon` : `bu yerda ${diff.toFixed(0)}% qimmat`}</b>
                  </div>
                )}
              </div>
              <div style={{ textAlign: "right" }}>
                <b className="mono" style={{ fontSize: 22 }}>{fmt(it.price)}</b>
                <div className="small muted">so‘m/kg</div>
              </div>
            </div>
          );
        })}
        <p className="note">Taqqoslash: korzinka.uz supermarketlaridagi haqiqiy chakana narx (filiallar medianasi), har soatda yangilanadi.</p>
      </div>
      <div className="row" style={{ justifyContent: "center", marginTop: 14 }}>
        <Link className="btn" href="/korzinka">Supermarket narxlari</Link>
        <Link className="btn" href="/rastalar">Barcha rastalar</Link>
      </div>
    </div>
  );
}
