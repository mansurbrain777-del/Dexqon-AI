import type { Metadata } from "next";
import { Calculator } from "./Calculator";

export const metadata: Metadata = { title: "Daromad kalkulyatori" };

export default function Page() {
  return <Calculator />;
}
