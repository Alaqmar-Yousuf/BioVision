import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plant Disease Diagnosis",
  description:
    "Upload a leaf image to classify foliar pathology across 20 active crops (62 classes) with EfficientNet-B0 and Grad-CAM visual explainability.",
};

export default function DiagnosisLayout({ children }: { children: React.ReactNode }) {
  return children;
}
