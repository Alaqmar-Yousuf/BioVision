"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { DiagnosisTab } from "@/components/tabs/DiagnosisTab";
import { useAppStore } from "@/store/useAppStore";
import type { DiagnosisResponse } from "@/types";

export default function DiagnosisPage() {
  const router = useRouter();
  const setDiagnosis = useAppStore((s) => s.setDiagnosis);

  const handleDiagnosisComplete = (
    result: DiagnosisResponse,
    previewUrl?: string | null
  ) => {
    setDiagnosis(result, previewUrl);
  };

  const handleGoToForecaster = () => {
    router.push("/forecast");
  };

  return (
    <div className="w-full flex flex-col flex-1">
      <DiagnosisTab
        onDiagnosisComplete={handleDiagnosisComplete}
        onGoToForecaster={handleGoToForecaster}
      />
    </div>
  );
}
