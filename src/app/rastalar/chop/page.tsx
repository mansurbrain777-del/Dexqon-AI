import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { PrintButton } from "./PrintButton";
import { getDb } from "@/server/db";
import { rname } from "@/lib/format";

export const metadata: Metadata = { title: "Rasta QR — chop etish" };
export const dynamic = "force-dynamic";

/** Chop etish uchun QR kartalar (A4 da 6 ta) */
export default async function PrintPage({ searchParams }: { searchParams: Promise<{ market?: string; id?: string }> }) {
  const { market, id } = await searchParams;
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  let list = (await getDb()).stalls;
  if (id) list = list.filter((s) => s.id === id);
  else if (market) list = list.filter((s) => s.market === market);
  const cards = await Promise.all(list.map(async (s) => ({ s, svg: await QRCode.toString(`${origin}/r/${s.id}`, { type: "svg", margin: 1, color: { dark: "#06281C", light: "#ffffff" } }) })));

  return (
    <>
      <div className="noprint row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
        <div><h1>QR kartalar</h1><p className="muted small">{list.length} ta rasta · A4 varaqda 6 tadan</p></div>
        <PrintButton />
      </div>
      <div className="qrSheet">
        {cards.map(({ s, svg }) => (
          <div key={s.id} className="qrCard">
            <div className="qrBrand">Dehqon Narxi AI</div>
            <div className="qrMarket">{s.market} · {rname(s.region)}</div>
            <div className="qrNum">{s.row}-{s.number}</div>
            <div className="qrImg" dangerouslySetInnerHTML={{ __html: svg }} />
            <div className="qrSeller">{s.seller}</div>
            <div className="qrHint">Skanerlang — bugungi narxlar va supermarket bilan solishtirish</div>
            <div className="qrId">{s.id}</div>
          </div>
        ))}
      </div>
    </>
  );
}
