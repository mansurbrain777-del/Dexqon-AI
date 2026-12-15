import { getDb } from "@/server/db";
import { ok } from "@/server/http";

export async function GET() {
  const db = await getDb();
  return ok({ status: "ok", time: new Date().toISOString(), counts: { users: db.users.length, prices: db.prices.length, listings: db.listings.length, orders: db.orders.length } });
}
