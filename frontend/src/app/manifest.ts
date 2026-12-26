import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BioVision — Agricultural AI Platform",
    short_name: "BioVision",
    description:
      "Foliar plant-disease detection across 20 active crops (62 classes) with Grad-CAM explainability, alongside UN FAOSTAT crop yield forecasting across 26 crops.",
    start_url: "/",
    display: "standalone",
    background_color: "#07120D",
    theme_color: "#07120D",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
