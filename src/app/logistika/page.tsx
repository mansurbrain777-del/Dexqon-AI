import type { Metadata } from "next";
import { Logistics } from "./Logistics";

export const metadata: Metadata = { title: "Logistika" };

export default function Page() {
  return <Logistics />;
}
