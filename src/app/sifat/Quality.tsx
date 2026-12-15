"use client";
import { useEffect, useRef, useState } from "react";
import { Bar, Field, PageHeader, ProductSelect } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ProductIcon } from "@/components/ProductIcon";
import { productById } from "@/data/products";
import { analyzePixels, type QualityResult } from "@/lib/engine/quality";

/** Demo rasm: tanlangan mahsulot rangida «mevalar» chiziladi (sifatli yoki dog‘li) */
function demoImage(canvas: HTMLCanvasElement, productId: string, bad: boolean) {
  const g = canvas.getContext("2d")!;
  canvas.width = 480;
  canvas.height = 320;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 480, 320);
  const p = productById(productId)!;
  const hue = p.hue[1] >= p.hue[0] ? (p.hue[0] + p.hue[1]) / 2 : 5;
  for (let k = 0; k < 9; k++) {
    const x = 80 + (k % 3) * 160, y = 60 + Math.floor(k / 3) * 100;
    g.beginPath();
    g.arc(x, y, 42, 0, Math.PI * 2);
    g.fillStyle = `hsl(${bad && k % 3 === 0 ? 70 : hue}, ${bad ? 45 : 75}%, ${bad ? 38 : 48}%)`;
    g.fill();
    if (bad && k % 2) {
      g.beginPath();
      g.arc(x + 12, y - 8, 14, 0, Math.PI * 2);
      g.fillStyle = "#1d140c";
      g.fill();
    }
  }
}

export function Quality() {
  const [product, setProduct] = useState("tomato");
  const [res, setRes] = useState<QualityResult | null>(null);
  const [src, setSrc] = useState("");
  const [cam, setCam] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  const analyze = (label: string) => {
    const c = canvas.current!;
    setRes(analyzePixels(c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data, product));
    setSrc(label);
  };
  function fromFile(f: File) {
    const img = new Image();
    img.onload = () => {
      const c = canvas.current!, k = Math.min(1, 640 / img.width);
      c.width = img.width * k;
      c.height = img.height * k;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      analyze(f.name);
    };
    img.src = URL.createObjectURL(f);
  }
  function stopCam() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam(false);
  }
  async function startCam() {
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCam(true);
      setTimeout(() => {
        if (video.current) {
          video.current.srcObject = stream.current;
          void video.current.play();
        }
      }, 0);
    } catch {
      setRes({ ok: false, reason: "Kameraga ruxsat berilmadi yoki kamera topilmadi. Rasm yuklang." });
    }
  }
  function snap() {
    const v = video.current!, c = canvas.current!;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    stopCam();
    analyze("Kamera");
  }
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  return (
    <>
      <PageHeader kicker="AI Product Quality Scanner" title="Sifat skaneri">
        Telefon kamerasi yoki rasm orqali: rang (yetilganlik), dog‘lar/shikastlar, bir xillik tahlili va taxminiy A/B/C nav. Tahlil brauzerda bajariladi — rasm serverga yuborilmaydi.
      </PageHeader>
      <div className="grid g2">
        <div className="card">
          <div className="row">
            <ProductIcon id={product} size={34} />
            <Field label="Mahsulot"><ProductSelect value={product} onChange={(e) => setProduct(e.target.value)} /></Field>
            <label className="btn">
              <Icon name="image" />Rasm yuklash
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && fromFile(e.target.files[0])} />
            </label>
            {cam ? (
              <>
                <button className="btn primary" onClick={snap}><Icon name="camera" />Suratga olish</button>
                <button className="btn" onClick={stopCam}>Yopish</button>
              </>
            ) : (
              <button className="btn" onClick={startCam}><Icon name="camera" />Kamera</button>
            )}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => { demoImage(canvas.current!, product, false); analyze("Demo: sifatli partiya"); }}>Demo: sifatli</button>
            <button className="btn sm" onClick={() => { demoImage(canvas.current!, product, true); analyze("Demo: shikastlangan partiya"); }}>Demo: shikastlangan</button>
          </div>
          <div style={{ marginTop: 12, borderRadius: 12, overflow: "hidden", background: "var(--surface2)" }}>
            {cam && <video ref={video} playsInline muted style={{ width: "100%", display: "block" }} />}
            <canvas ref={canvas} style={{ width: "100%", display: cam || !src ? "none" : "block" }} />
            {!cam && !src && <div className="empty">Rasm yuklang, kamerani yoqing yoki demo rasmni tanlang.</div>}
          </div>
        </div>
        <div className="card">
          {!res ? (
            <p className="muted">Natija shu yerda chiqadi.</p>
          ) : !res.ok ? (
            <div className="callout warn">{res.reason}</div>
          ) : (
            <>
              <div className="ch">
                <div><div className="kicker">Natija · {src}</div><h2>Taxminiy nav: {res.grade}</h2></div>
                <div className="ring" style={{ ["--p" as string]: res.score.toFixed(0) }}><div>{res.score.toFixed(0)}</div></div>
              </div>
              {([["Yetilganlik (rang)", res.ripeness, false], ["Dog‘ / shikast", res.blemish * 4, true], ["Bir xillik", res.uniform, false]] as [string, number, boolean][]).map(([n, v, bad]) => (
                <div key={n} style={{ margin: "12px 0" }}>
                  <div className="ch small"><span>{n}</span><b className="mono">{Math.min(100, v).toFixed(0)}%</b></div>
                  <Bar pct={v} bad={bad} />
                </div>
              ))}
              <div className={`callout ${res.grade === "C" ? "warn" : ""}`} style={{ marginTop: 10 }}>
                {res.grade === "A"
                  ? "Supermarket va eksport uchun mos. Marketplace’da «Nav A» bilan joylang."
                  : res.grade === "B"
                    ? "Bozor va restoranlar uchun mos. Saralash bilan bir qismini A navga chiqarish mumkin."
                    : "Qayta ishlash (konserva, sharbat) yoki chegirmali savdo tavsiya etiladi — «Isrofga qarshi» bo‘limi."}
              </div>
              <p className="note">Evristik kompyuter ko‘rishi (rang/yorug‘lik). Keyingi bosqichda CNN model (MobileNet) ulanadi.</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
