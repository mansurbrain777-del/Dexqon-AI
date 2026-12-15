import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Waste } from "./Waste";

export const metadata: Metadata = { title: "Isrofga qarshi" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Waste user={await getSession()} />;
}
