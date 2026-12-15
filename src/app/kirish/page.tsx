import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/server/auth";
import { Login } from "./Login";

export const metadata: Metadata = { title: "Kirish" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <Suspense>
      <Login user={await getSession()} />
    </Suspense>
  );
}
