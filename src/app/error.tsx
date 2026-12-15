"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="callout bad" style={{ marginTop: 20 }}>
      <b>Sahifada xato:</b> {error.message}
      <div style={{ marginTop: 10 }}><button className="btn sm" onClick={reset}>Qayta urinish</button></div>
    </div>
  );
}
