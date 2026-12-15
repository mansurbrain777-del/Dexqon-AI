import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { Admin } from "./Admin";

export const metadata: Metadata = { title: "Admin panel" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getSession();
  if (user?.role !== "admin") redirect("/kirish?next=/admin");
  return <Admin me={user.email} />;
}
