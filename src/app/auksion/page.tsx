import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Auctions } from "./Auctions";

export const metadata: Metadata = { title: "Auksion" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Auctions user={await getSession()} />;
}
