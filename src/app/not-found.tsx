import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty" style={{ marginTop: 40 }}>
      <h2>404 — sahifa topilmadi</h2>
      <p className="muted" style={{ margin: "10px 0 16px" }}>Bu manzil mavjud emas yoki ko‘chirilgan.</p>
      <Link className="btn primary" href="/">Bosh sahifaga</Link>
    </div>
  );
}
