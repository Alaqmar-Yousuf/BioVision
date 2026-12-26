import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crop Coverage Index",
  description:
    "Explore BioVision's 20 active foliar disease-detection crops (62 classes), 7 upcoming vision crops, and 26 UN FAOSTAT yield-forecast crops.",
};

export default function CropsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
