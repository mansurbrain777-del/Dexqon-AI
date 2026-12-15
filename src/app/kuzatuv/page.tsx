import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Trace } from "./Trace";

export const metadata: Metadata = { title: "QR kuzatuv" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Trace user={await getSession()} />;
}
