import { create } from "zustand";
import type { DiagnosisResponse, YieldResponse } from "@/types";

// Clear any legacy persisted session store so a full page reload always starts fresh
if (typeof window !== "undefined") {
  try {
    window.sessionStorage.removeItem("biovision_session_store");
  } catch {
    // Ignore storage access errors
  }
}

export type ServerStatus = "ready" | "waking" | "offline";

export interface AppState {
  diagnosisData: DiagnosisResponse | null;
  originalImagePreview: string | null;
  yieldData: YieldResponse | null;
  preselectedCrop: string | null;
  hasHydrated: boolean;
  serverStatus: ServerStatus;

  setDiagnosis: (
    data: DiagnosisResponse | null,
    imagePreview?: string | null
  ) => void;
  setYield: (data: YieldResponse | null) => void;
  setPreselectedCrop: (crop: string | null) => void;
  setHasHydrated: (hydrated: boolean) => void;
  setServerStatus: (status: ServerStatus) => void;
  clearDiagnosis: () => void;
  clearYield: () => void;
  clearAll: () => void;
}

// Crop name mapping: Diagnosed Crop -> UN FAOSTAT Crop
const CROP_TO_FAO: Record<string, string | null> = {
  Apple: "Apples",
  Banana: "Bananas",
  Blueberry: "Blueberries",
  Cherry: "Cherries",
  Corn: "Maize (corn)",
  "Corn (Maize)": "Maize (corn)",
  Cucumber: "Cucumbers and gherkins",
  Grape: "Grapes",
  Mango: "Mangoes, guavas and mangosteens",
  Orange: "Oranges",
  Peach: "Peaches and nectarines",
  "Pepper (Bell)": "Chillies and peppers, green (Capsicum spp. and Pimenta spp.)",
  Potato: "Potatoes",
  Raspberry: "Raspberries",
  Rice: "Rice",
  Soybean: null,
  Squash: "Pumpkins, squash and gourds",
  Strawberry: "Strawberries",
  Tomato: "Tomatoes",
  Watermelon: "Watermelons",
  Wheat: "Wheat",
};

export const useAppStore = create<AppState>()((set) => ({
  diagnosisData: null,
  originalImagePreview: null,
  yieldData: null,
  preselectedCrop: null,
  hasHydrated: true,
  serverStatus: "waking",

  setDiagnosis: (data, imagePreview = null) => {
    let faoCrop: string | null = null;
    if (data?.top_prediction?.crop) {
      faoCrop = CROP_TO_FAO[data.top_prediction.crop] ?? null;
    }

    set((state) => ({
      diagnosisData: data,
      originalImagePreview:
        imagePreview !== undefined ? imagePreview : state.originalImagePreview,
      preselectedCrop: faoCrop ?? state.preselectedCrop,
    }));
  },

  setYield: (data) => set({ yieldData: data }),

  setPreselectedCrop: (crop) => set({ preselectedCrop: crop }),

  setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

  setServerStatus: (serverStatus) => set({ serverStatus }),

  clearDiagnosis: () =>
    set({
      diagnosisData: null,
      originalImagePreview: null,
    }),

  clearYield: () => set({ yieldData: null }),

  clearAll: () =>
    set({
      diagnosisData: null,
      originalImagePreview: null,
      yieldData: null,
      preselectedCrop: null,
    }),
}));
