import type { Metadata } from "next";
import { Quality } from "./Quality";

export const metadata: Metadata = { title: "Sifat skaneri" };

export default function Page() {
  return <Quality />;
}
