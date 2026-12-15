import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Farm } from "./Farm";

export const metadata: Metadata = { title: "Aqlli ferma" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Farm user={await getSession()} />;
}
