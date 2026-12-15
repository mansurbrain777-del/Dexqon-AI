import type { Metadata } from "next";
import { BuyerMatch } from "./BuyerMatch";

export const metadata: Metadata = { title: "Xaridor topish" };

export default function Page() {
  return <BuyerMatch />;
}
