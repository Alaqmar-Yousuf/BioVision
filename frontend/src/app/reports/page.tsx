"use client";

import React from "react";
import { ReportTab } from "@/components/tabs/ReportTab";
import { useAppStore } from "@/store/useAppStore";

export default function ReportsPage() {
  const diagnosisData = useAppStore((s) => s.diagnosisData);
  const yieldData = useAppStore((s) => s.yieldData);

  return (
    <div className="w-full flex flex-col flex-1">
      <ReportTab diagnosisData={diagnosisData} yieldData={yieldData} />
    </div>
  );
}
