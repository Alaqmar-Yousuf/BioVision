import { BrandedLoading } from "@/components/brand/BrandedLoading";

export default function ForecastLoading() {
  return (
    <BrandedLoading
      label="Loading UN FAOSTAT Yield Forecaster..."
      variant="forecast"
    />
  );
}
