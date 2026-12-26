# BioVision — Agricultural Intelligence Platform

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15+-FF6F00?style=for-the-badge&logo=tensorflow)](https://www.tensorflow.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-F7931E?style=for-the-badge&logo=scikit-learn)](https://scikit-learn.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

**A decoupled multimodal agricultural AI platform combining deep foliar disease detection with Grad-CAM explainability and UN FAOSTAT agro-climatic yield forecasting.**

</div>

---

## Overview

BioVision connects two independent machine learning pipelines into one editorial agricultural workbench:

1. **Foliar Disease Detection (Computer Vision + XAI)**
   - **Architecture:** Fine-tuned `EfficientNetB0` CNN (`models/disease_model.keras`)
   - **Coverage:** **20 active crops** across **62 disease & healthy classes** (`models/class_names.json`)
   - **Holdout Test Performance:** **96.56%** accuracy, **96.88%** macro F1-score across **4,249** test leaf images
   - **Explainability:** Live **Grad-CAM** saliency heatmaps extracted from the `top_conv` layer with an interactive split/alpha-blend inspector

2. **Agro-Climatic Yield Forecasting (Tabular ML)**
   - **Architecture:** `RandomForestRegressor` pipeline (`100` trees, `max_depth=25`, `min_samples_leaf=2`) with `ColumnTransformer` (`SimpleImputer` + `OneHotEncoder`) stored in `models/yield_model.joblib`
   - **Coverage:** **26 FAO crops** across **98 countries** trained on **31,621** historical UN FAOSTAT & World Bank climate records (1990–2013)
   - **Holdout Test Performance:** **$R^2 = 0.9022$**, **MAE = 36,003.12 hg/ha** (~3.60 t/ha), **RMSE = 90,174.33 hg/ha**

3. **Combined Agronomic Report Builder**
   - Automatically maps diagnosed leaf crops to their corresponding UN FAOSTAT crop (`VISION_TO_YIELD` / `CROP_TO_FAO`), applies an illustrative heuristic disease-loss scenario (`0%` healthy, `20%` early/spot, `50%` severe blight/rot), and builds a printable assessment dossier.

> **Note on Crop Coverage:** BioVision keeps plant-disease vision coverage (**20 active vision crops**, plus **7 yield-only upcoming vision crops**) distinct from FAO yield-forecast coverage (**26 FAO crops**; Soybean is vision-only and excluded from FAO yield forecasting).

---

## System Architecture

```text
Next.js 16 Client (App Router, React 19, Tailwind CSS v4, Motion, Zustand)
  ├── /            Editorial Overview & Pipeline Story
  ├── /crops       Photographic Crop Coverage Index (20 Active + 7 Upcoming)
  ├── /diagnosis   Leaf Specimen Upload, Top-3 Softmax & Grad-CAM Inspector
  ├── /forecast    UN FAOSTAT Agro-Climatic Yield Forecaster (98 Countries × 26 Crops)
  ├── /reports     Combined Printable Agronomic Report & Scenario Builder
  └── /metrics     Empirical Model Benchmarks, Curves & 62×62 Confusion Matrix
         │
         │ HTTP REST (JSON / Multipart FormData)
         ▼
FastAPI Backend (backend/main.py + backend/gradcam.py)
  ├── GET  /api/health
  ├── GET  /api/schema
  ├── GET  /api/metrics
  ├── GET  /api/reports/image/{filename}
  ├── POST /api/diagnose        → EfficientNetB0 + Grad-CAM overlay
  └── POST /api/forecast        → Scikit-learn RandomForest Pipeline
```

---

## Project Structure

```text
ai-project/
├── backend/
│   ├── main.py                 # FastAPI app, model loading, REST endpoints
│   ├── gradcam.py              # Grad-CAM heatmap extraction & JET overlay
│   ├── requirements.txt        # Backend Python dependencies
│   ├── Dockerfile              # Container build configuration
│   └── Procfile                # Cloud process entry command
├── frontend/
│   ├── public/                 # Crop photos, hero imagery, sample leaves, OG image
│   └── src/
│       ├── app/                # Next.js App Router pages (/, /crops, /diagnosis, /forecast, /reports, /metrics)
│       ├── components/         # UI components (brand, crops, hero, metrics, motion, navigation, story, tabs, ui, workbench)
│       ├── config/             # API base URL & bundled fallback feature schema
│       ├── data/               # Crop catalog, image map, class names, empirical evaluation JSONs
│       ├── store/              # Zustand in-memory cross-tab state (resets on full page reload)
│       └── types/              # Shared TypeScript interfaces
├── models/
│   ├── disease_model.keras     # Trained EfficientNetB0 weights (~29 MB)
│   ├── class_names.json        # Ordered 62-class taxonomy list
│   ├── yield_model.joblib      # Trained Scikit-learn RandomForest pipeline (~47 MB)
│   └── feature_schema.json     # Valid countries, crops, and numeric bounds
├── reports/
│   ├── classifier_metrics.json # Holdout accuracy, macro F1, class & test sample counts
│   ├── yield_metrics.json      # Holdout R², MAE, RMSE, row & crop counts
│   ├── classification_report.txt
│   ├── confusion_matrix.png
│   ├── training_curves.png
│   ├── yield_actual_vs_pred.png
│   └── yield_importance.png
├── scripts/
│   ├── build_fao_dataset.py    # Merges FAOSTAT yield data with climate records
│   ├── train_classifier.py     # Two-phase EfficientNetB0 training & evaluation
│   ├── train_yield.py          # RandomForestRegressor training & permutation importance
│   └── BioVision_Colab_Training.ipynb
├── PROJECT_AND_VIVA_GUIDE.md   # Deep-dive technical & Viva preparation guide
├── README.md
└── requirements.txt
```

---

## Local Development Setup

### Prerequisites
- **Python** 3.11+ (with `pip`)
- **Node.js** 20+ (with `npm`)

### 1. Start the FastAPI Backend

```bash
# From project root
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Verify health at `http://127.0.0.1:8000/api/health`.

### 2. Start the Next.js Frontend

```bash
cd frontend
npm install
npm run dev
```

For a production build and run:

```bash
cd frontend
npx next build --webpack
npx next start -H 127.0.0.1 -p 3000
```

Open `http://127.0.0.1:3000` in your browser. By default, `frontend/src/config/api.ts` points to `http://127.0.0.1:8000` (override with `NEXT_PUBLIC_API_URL` in `frontend/.env.local`).

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns service status, loaded model flags, and `classes_count` (`62`). |
| `GET` | `/api/schema` | Returns `feature_schema.json` (98 countries, 26 crops, numeric min/max/median). |
| `GET` | `/api/metrics` | Returns empirical metrics from `reports/classifier_metrics.json` & `reports/yield_metrics.json`. |
| `GET` | `/api/reports/image/{filename}` | Serves evaluation plots (`training_curves.png`, `confusion_matrix.png`, `yield_actual_vs_pred.png`, `yield_importance.png`). |
| `POST` | `/api/diagnose` | Accepts multipart `file` image; returns `top_prediction`, `top_3`, `gradcam_image` (base64 PNG), and `matched_fao_crop`. |
| `POST` | `/api/forecast` | Accepts `{ Area, Item, average_rain_fall_mm_per_year, pesticides_tonnes, avg_temp }`; returns yield in `hg/ha` and `tonnes/ha`. |

---

## Additional Documentation

- See [PROJECT_AND_VIVA_GUIDE.md](PROJECT_AND_VIVA_GUIDE.md) for a complete walkthrough of both ML models, training code, Grad-CAM mathematics, frontend/backend architecture, and Viva Q&A preparation.
