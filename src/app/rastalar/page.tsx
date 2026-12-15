import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Stalls } from "./Stalls";

export const metadata: Metadata = { title: "Rasta QR-kodlari" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Stalls user={await getSession()} />;
}
