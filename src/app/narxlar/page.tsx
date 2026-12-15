import type { Metadata } from "next";
import { PricesView } from "./PricesView";

export const metadata: Metadata = { title: "Jonli narxlar" };

export default function Page() {
  return <PricesView />;
}
