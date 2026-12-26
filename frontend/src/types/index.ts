export interface PredictionItem {
  class_name: string;
  raw_name: string;
  crop: string;
  disease: string;
  probability: number;
  is_healthy: boolean;
}

export interface DiagnosisResponse {
  top_prediction: PredictionItem;
  top_3: PredictionItem[];
  gradcam_image: string | null;
  matched_fao_crop: string | null;
}

export interface YieldInputs {
  Area: string;
  Item: string;
  average_rain_fall_mm_per_year: number;
  pesticides_tonnes: number;
  avg_temp: number;
}

export interface YieldResponse {
  predicted_yield_hg_ha: number;
  predicted_yield_tonnes_ha: number;
  inputs: YieldInputs;
}

export interface NumericFeatureBounds {
  type: string;
  min: number;
  max: number;
  default: number;
}

export interface CategoricalFeatureBounds {
  type: string;
  options: string[];
}

export interface FeatureSchema {
  Area?: CategoricalFeatureBounds;
  Item?: CategoricalFeatureBounds;
  average_rain_fall_mm_per_year?: NumericFeatureBounds;
  pesticides_tonnes?: NumericFeatureBounds;
  avg_temp?: NumericFeatureBounds;
}

export interface ClassifierMetrics {
  test_accuracy?: number;
  macro_f1?: number;
  n_classes?: number;
  n_test_images?: number;
}

export interface YieldMetrics {
  target?: string;
  best_model?: string;
  n_rows?: number;
  n_crops?: number;
  test_mae?: number;
  test_rmse?: number;
  test_r2?: number;
  target_min?: number;
  target_max?: number;
}

export interface EmpiricalMetricsResponse {
  classifier?: ClassifierMetrics;
  yield?: YieldMetrics;
  has_confusion_matrix?: boolean;
  has_training_curves?: boolean;
  has_yield_actual_vs_pred?: boolean;
  has_yield_importance?: boolean;
}

export interface HealthResponse {
  status: string;
  disease_model_loaded: boolean;
  yield_model_loaded: boolean;
  classes_count: number;
}

export interface CropInfo {
  name: string;
  status: "active" | "roadmap";
  category: "Fruit" | "Grain" | "Vegetable";
  classesCount?: number;
  classes?: string[];
  faoItem?: string;
}
