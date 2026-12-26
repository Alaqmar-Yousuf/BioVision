import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crop Yield Forecast",
  description:
    "Forecast regional crop yield across 26 UN FAOSTAT crops and 98 countries using rainfall, pesticide volume, and mean annual temperature.",
};

export default function ForecastLayout({ children }: { children: React.ReactNode }) {
  return children;
}
