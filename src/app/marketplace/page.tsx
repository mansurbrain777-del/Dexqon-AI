import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Marketplace } from "./Marketplace";

export const metadata: Metadata = { title: "Marketplace" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Marketplace user={await getSession()} />;
}
