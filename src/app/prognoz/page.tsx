import type { Metadata } from "next";
import { ForecastView } from "./ForecastView";

export const metadata: Metadata = { title: "Narx prognozi" };

export default function Page() {
  return <ForecastView />;
}
