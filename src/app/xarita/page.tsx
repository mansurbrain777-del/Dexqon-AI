import type { Metadata } from "next";
import { MarketMap } from "./MarketMap";

export const metadata: Metadata = { title: "Bozor xaritasi" };

export default function Page() {
  return <MarketMap />;
}
