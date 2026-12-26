import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agronomic Reports",
  description:
    "Combine your leaf disease diagnosis and UN FAOSTAT yield forecast into a printable summary report with reference context.",
};

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
