import type { Metadata } from "next";
import { Weather } from "./Weather";

export const metadata: Metadata = { title: "Ob-havo va hosil" };

export default function Page() {
  return <Weather />;
}
