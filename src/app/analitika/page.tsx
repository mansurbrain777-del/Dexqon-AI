import type { Metadata } from "next";
import { getSession, hasRole } from "@/server/auth";
import { Analytics } from "./Analytics";

export const metadata: Metadata = { title: "Analitika" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getSession();
  return <Analytics personal={hasRole(user, "farmer", "b2b", "logistics")} />;
}
