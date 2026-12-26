import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Model Metrics",
  description:
    "Verified holdout performance metrics for BioVision's EfficientNet-B0 disease classifier (96.56% accuracy) and Random Forest yield regressor (R² 0.9022).",
};

export default function MetricsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
