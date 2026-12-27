import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { FloatingNavbar } from "@/components/navigation/FloatingNavbar";
import { Footer } from "@/components/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#07120D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://biovision.agro.ai"),
  title: {
    default: "BioVision — See Beyond the Leaf",
    template: "%s | BioVision",
  },
  description:
    "Foliar plant-disease detection across 20 active crops (62 classes) with Grad-CAM explainability, alongside a UN FAOSTAT harvest yield forecast model across 26 crops.",
  applicationName: "BioVision",
  authors: [{ name: "BioVision Contributors", url: "https://github.com/Alaqmar-Yousuf/BioVision" }],
  generator: "Next.js",
  keywords: [
    "plant disease diagnosis",
    "agricultural AI",
    "crop yield forecasting",
    "leaf pathology",
    "deep learning",
    "Grad-CAM explainability",
    "UN FAOSTAT",
    "PlantVillage benchmark",
    "precision agriculture",
    "phytopathology",
  ],
  referrer: "origin-when-cross-origin",
  creator: "BioVision Engineering Team",
  publisher: "BioVision Research",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://biovision.agro.ai",
    siteName: "BioVision",
    title: "BioVision — See Beyond the Leaf",
    description:
      "Foliar disease detection across 20 active crops (62 classes) with Grad-CAM explainability, alongside UN FAOSTAT yield forecasting across 26 crops.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BioVision — See Beyond the Leaf: Plant disease detection and UN FAOSTAT yield forecasting",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BioVision — See Beyond the Leaf",
    description:
      "Foliar disease detection across 20 active crops (62 classes) with Grad-CAM explainability, alongside UN FAOSTAT yield forecasting across 26 crops.",
    images: ["/og-image.png"],
    creator: "@biovision_ai",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://biovision.agro.ai/#app",
      "name": "BioVision Multimodal Agro-AI Engine",
      "url": "https://biovision.agro.ai",
      "applicationCategory": "AgricultureApplication",
      "operatingSystem": "All modern web browsers",
      "description":
        "Foliar disease detection across 20 active crops (62 classes) with Grad-CAM explainability and UN FAOSTAT crop yield forecasting across 26 crops.",
      "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "featureList": [
        "Foliar pathology diagnosis across 20 crop taxa and 62 conditions",
        "Spatial Grad-CAM activation heatmap overlay",
        "UN FAOSTAT macro-crop harvest yield regression",
        "Full empirical training transparency and confusion matrix telemetry",
      ],
      "creator": {
        "@type": "Organization",
        "name": "BioVision Agronomic Research Consortium",
        "url": "https://biovision.agro.ai",
      },
    },
    {
      "@type": "Dataset",
      "@id": "https://biovision.agro.ai/#plantvillage",
      "name": "PlantVillage Phytopathology Benchmark Subset",
      "description": "54,306 curated leaf images across 62 disease and healthy classes.",
      "citation": "https://arxiv.org/abs/1511.08060",
    },
    {
      "@type": "Dataset",
      "@id": "https://biovision.agro.ai/#faostat",
      "name": "UN FAOSTAT Agricultural Production Database",
      "description":
        "31,621 country-year-crop records tracking yield, rainfall, temperature, and pesticide volume from 1990 to 2013.",
      "url": "https://www.fao.org/faostat",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#07120D] text-[#F4F1E8] font-sans antialiased selection:bg-[#B6F25B] selection:text-[#07120D]">
        {/* Accessible Skip to Content Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-[#B6F25B] focus:text-[#07120D] focus:font-mono focus:text-xs focus:font-semibold focus:rounded-md focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white transition-transform"
        >
          Skip to main content
        </a>

        {/* Subtle tactile film-grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 opacity-[0.025] bg-noise"
        />

        {/* Floating Pill Island Navigation */}
        <FloatingNavbar />

        {/* Main page content */}
        <main
          id="main-content"
          className="min-h-screen flex flex-col pt-16 md:pt-20 pb-20 md:pb-0"
        >
          {children}
        </main>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
