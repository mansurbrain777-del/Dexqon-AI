import { ok } from "@/server/http";
import { getKorzinka, korzinkaHistory, produceIndex } from "@/server/korzinka";

/** GET /api/korzinka — Korzinka «Hafta super narxlari» + meva-sabzavot chakana narxlari (1 soat kesh) + soatlik tarix */
export async function GET() {
  const d = await getKorzinka();
  return ok({ ...d, index: produceIndex(d), history: await korzinkaHistory() });
}
