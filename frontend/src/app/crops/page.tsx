"use client";

import React, { Suspense } from "react";
import { CropCoverageSection } from "@/components/crops/CropCoverageSection";

export default function CropsPage() {
  return (
    <div className="w-full flex flex-col flex-1 overflow-x-clip">
      <Suspense fallback={null}>
        <CropCoverageSection />
      </Suspense>
    </div>
  );
}
