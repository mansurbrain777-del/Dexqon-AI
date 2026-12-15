import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { Notifications } from "./Notifications";

export const metadata: Metadata = { title: "Bildirishnomalar" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return <Notifications user={await getSession()} />;
}
