"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui";
import type { SellOption } from "@/lib/engine/sell";
import { api } from "@/lib/api";
import { fmt, rname } from "@/lib/format";
import { Icon } from "@/components/Icon";

type Answer = { ok: false; text: string } | { ok: true; title: string; best: SellOption; alts: SellOption[]; count: number; notes: string[] };
type Msg = { who: "me" | "ai" | "sys"; text?: string; ans?: Answer };

const SUGGEST = [
  "Navoiyda 2 tonna pomidor bor, qayerga sotay?",
  "Samarqandda 500 kg uzum A nav",
  "Buxoroda 3 t kartoshka",
  "Farg‘onada 800 kg olma qayerga sotish foydali?",
];
const RISK: Record<string, string> = { past: "ok", "o‘rta": "warn", yuqori: "bad" };

type Recognition = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; start: () => void };

export function AiChat() {
  const sp = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "sys", text: "Mahsulot, miqdor va hududni yozing — AI tasdiqlangan narxlar asosida hisoblaydi." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  async function ask(q: string) {
    if (!q.trim() || busy) return;
    setMsgs((m) => [...m, { who: "me", text: q }]);
    setText("");
    setBusy(true);
    const r = await api<Answer>("/api/ai", { body: { text: q } });
    setMsgs((m) => [...m, r.ok ? { who: "ai", ans: r.data } : { who: "ai", text: `Xato: ${r.error}` }]);
    setBusy(false);
  }

  useEffect(() => {
    const q = sp.get("q");
    if (q && !asked.current) {
      asked.current = true;
      void ask(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  function voice() {
    const W = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) {
      setMsgs((m) => [...m, { who: "sys", text: "Brauzeringiz ovozli kiritishni qo‘llamaydi." }]);
      return;
    }
    const r = new Ctor();
    r.lang = "uz-UZ";
    r.onresult = (e) => setText(e.results[0][0].transcript);
    r.onend = () => setRec(false);
    setRec(true);
    r.start();
  }

  return (
    <>
      <PageHeader demo="DEMO narxlar asosida" kicker="Dehqon AI" title="AI yordamchi">
        Matn yoki ovoz bilan so‘rang. Javob faqat tasdiqlangan narxlar, xaridor so‘rovlari, transport va prognoz asosida hisoblanadi. Ma’lumot yetmasa, AI buni ochiq aytadi.
      </PageHeader>
      <div className="grid g3">
        <div className="card span2 chat">
          <div className="msgs" ref={box}>
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.who}`}>
                {m.text}
                {m.ans && (m.ans.ok ? <AnswerView a={m.ans} /> : m.ans.text)}
              </div>
            ))}
            {busy && <div className="msg ai muted">Hisoblanmoqda…</div>}
          </div>
          <div className="suggest">
            {SUGGEST.map((s) => (
              <button key={s} className="btn sm" onClick={() => ask(s)}>{s}</button>
            ))}
          </div>
          <form className="chatbar" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Savol bering…" aria-label="Savol" />
            <button type="button" className={`btn icon ${rec ? "rec" : ""}`} onClick={voice} aria-label="Ovozli kiritish"><Icon name="mic" /></button>
            <button className="btn primary" disabled={busy}>Yuborish</button>
          </form>
        </div>
        <div className="card">
          <h3>AI nimalarni hisobga oladi</h3>
          <ul className="small muted" style={{ paddingLeft: 18, lineHeight: 1.9 }}>
            <li>Mahsulot, miqdor, sifat navi, joylashuv</li>
            <li>Hududlardagi tasdiqlangan narxlar (eskirganlari chiqarib tashlanadi)</li>
            <li>Xaridor talabi, to‘lov muddati, reyting</li>
            <li>Masofa, transport turi, yoqilg‘i</li>
            <li>Saqlanish muddati va yo‘lda yo‘qotish</li>
            <li>14 kunlik narx prognozi</li>
          </ul>
          <div className="callout" style={{ marginTop: 12 }}>AI shartnoma tuzmaydi va sizning roziligingizsiz hech qanday amal bajarmaydi.</div>
        </div>
      </div>
    </>
  );
}

function AnswerView({ a }: { a: Extract<Answer, { ok: true }> }) {
  const o = a.best;
  return (
    <div className="answer">
      <div className="small muted">{a.title} · {a.count} ta variant solishtirildi</div>
      <div className="best">
        <div className="kicker">Eng yaxshi variant</div>
        <h3>{o.name} · {rname(o.region)}</h3>
        <dl style={{ marginTop: 8 }}>
          <dt>Taxminiy tushum</dt><dd>{fmt(o.revenue)} so‘m</dd>
          <dt>Umumiy xarajat</dt><dd>{fmt(o.total)} so‘m</dd>
          <dt>Sof foyda</dt><dd className="up"><b>{fmt(o.net)} so‘m</b></dd>
          <dt>Yetkazish</dt><dd>{o.days} kun · {fmt(o.km)} km · {o.tr.vehicle.name}</dd>
          <dt>Xavf darajasi</dt><dd><span className={`pill ${RISK[o.risk]}`}>{o.risk} ({o.riskScore}/100)</span></dd>
        </dl>
      </div>
      {a.notes.map((n) => <p key={n} className="small">{n}</p>)}
      {a.alts.length > 0 && (
        <div className="tw">
          <table style={{ minWidth: 0 }}>
            <thead><tr><th>Muqobil</th><th className="r">Narx</th><th className="r">Sof foyda</th></tr></thead>
            <tbody>
              {a.alts.map((x, i) => (
                <tr key={x.name + i}><td>{x.name}</td><td className="r">{fmt(x.price)}</td><td className="r">{fmt(x.net)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="small muted">Manba: {o.source.place} · ishonch {o.source.reliability}%</div>
      <div className="row">
        <Link className="btn sm" href="/kalkulyator">Kalkulyatorda ochish</Link>
        <Link className="btn sm" href="/xaridorlar">Xaridorlarni ko‘rish</Link>
      </div>
    </div>
  );
}
