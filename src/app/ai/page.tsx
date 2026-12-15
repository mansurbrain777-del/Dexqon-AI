import type { Metadata } from "next";
import { Suspense } from "react";
import { AiChat } from "./AiChat";

export const metadata: Metadata = { title: "AI yordamchi" };

export default function Page() {
  return (
    <Suspense>
      <AiChat />
    </Suspense>
  );
}
