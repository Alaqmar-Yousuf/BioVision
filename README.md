# BioVision — Multimodal Agricultural Intelligence Platform

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=000000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=FFFFFF)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=FFFFFF)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=FFFFFF)](https://fastapi.tiangolo.com/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15+-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=FFFFFF)](https://www.tensorflow.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=FFFFFF)](https://scikit-learn.org/)

**Decoupled agricultural AI platform unifying deep foliar pathology vision, Grad-CAM explainability, and UN FAOSTAT agro-climatic yield forecasting.**

[Architecture](#-system-architecture) • [Empirical Benchmarks](#-empirical-model-benchmarks) • [Crop Coverage](#-crop-coverage-matrix) • [API Reference](#-rest-api-reference) • [Local Setup](#-local-development-setup) • [Viva & Technical Guide](PROJECT_AND_VIVA_GUIDE.md)

</div>

---

## Executive Summary

**BioVision** connects plant-level computer vision with country-level agronomic forecasting inside a cohesive multi-page web workbench:

1. **Foliar Disease Detection (`EfficientNetB0` + Grad-CAM)**  
   Classifies leaf photographs across **62 pathological and healthy classes** spanning **20 active crops**, achieving **96.56% holdout test accuracy** and **96.88% macro F1-score** across **4,249 test specimens**.
2. **Visual Explainability (`Grad-CAM`)**  
   Extracts spatial gradients from the final convolutional layer (`top_conv`) via `tf.GradientTape` and renders an interactive split-slider / alpha-blend heatmap overlay highlighting symptomatic foliar lesions.
3. **Agro-Climatic Yield Forecasting (`RandomForestRegressor`)**  
   Predicts expected crop yield (`hg/ha` and `tonnes/ha`) across **26 UN FAOSTAT crops** and **98 countries** using historical rainfall, pesticide usage, and mean temperature (**$R^2 = 0.9022$** on **31,621** records).
4. **Cross-Module Agronomic Report Builder**  
   Maps diagnosed vision crops to their corresponding UN FAOSTAT commodity (`VISION_TO_YIELD` / `CROP_TO_FAO`), pairs diagnosis results with yield forecasts, applies illustrative disease-loss scenarios, and exports printable assessment dossiers.

---

## System Architecture

BioVision uses a decoupled client-server architecture separating the **Next.js 16.4.6 App Router** presentation layer from the **FastAPI** ML inference microservice:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                 Next.js 16.4.6 Frontend (React 19, Tailwind v4)              │
│                                                                              │
│  /            Editorial Overview (BioHero, Capabilities, Pipeline Story)     │
│  /crops       27-Crop Photographic Directory (Search, Filters, Portal Modal) │
│  /diagnosis   Leaf Specimen Upload, Top-3 Softmax & Grad-CAM Inspector       │
│  /forecast    UN FAOSTAT Yield Forecaster (98 Countries x 26 Crops)          │
│  /reports     Combined Printable Assessment Dossier & Scenario Builder       │
│  /metrics     Empirical Benchmarks, Learning Curves & 62x62 Confusion Matrix │
│                                                                              │
│  State: In-memory Zustand store (shared across routes, resets on reload)     │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │ HTTP REST (JSON / Multipart FormData)
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                  FastAPI ASGI Backend (backend/main.py)                      │
│                                                                              │
│  Startup Model Cache: disease_model.keras + yield_model.joblib               │
│  REST Endpoints: /api/health, /api/schema, /api/metrics,                     │
│                  /api/reports/image/{file}, /api/diagnose, /api/forecast     │
└───────────────────┬──────────────────────────────────────┬───────────────────┘
                    │                                      │
                    ▼                                      ▼
┌──────────────────────────────────────┐  ┌────────────────────────────────────┐
│    Foliar Pathology Vision Engine    │  │    Agro-Climatic Yield Engine      │
│  - EfficientNetB0 (224x224x3 RGB)    │  │  - Scikit-Learn Pipeline           │
│  - 62 Softmax Classes (20 Crops)     │  │  - SimpleImputer + OneHotEncoder   │
│  - Grad-CAM (top_conv + JET overlay) │  │  - RandomForestRegressor (100 trees)│
└──────────────────────────────────────┘  └────────────────────────────────────┘
```

---

## Empirical Model Benchmarks

All evaluation metrics are loaded directly from `reports/classifier_metrics.json` and `reports/yield_metrics.json` and served live at `/metrics`:

### 1. Foliar Pathology Classifier (`models/disease_model.keras`)
| Attribute | Verified Value |
| :--- | :--- |
| **Backbone & Head** | `EfficientNetB0` (ImageNet weights) -> `GlobalAveragePooling2D` -> `Dropout(0.3)` -> `Dense(62, softmax)` |
| **Training Strategy** | Phase 1: Frozen backbone (`5` epochs, Adam `1e-3`); Phase 2: Top `30` layers unfrozen excluding `BatchNormalization` (`8` epochs, Adam `1e-5`) |
| **Holdout Test Accuracy** | **96.56%** (`0.9656`) |
| **Macro F1-Score** | **96.88%** (`0.9688`) |
| **Evaluated Test Partition** | **4,249** unseen leaf images across **62** classes |
| **Explainability** | Real-time Grad-CAM (`backend/gradcam.py`) over `top_conv` blended with `COLORMAP_JET` (`alpha=0.4`) |

### 2. Agro-Climatic Yield Regressor (`models/yield_model.joblib`)
| Attribute | Verified Value |
| :--- | :--- |
| **Pipeline** | `ColumnTransformer` (`SimpleImputer` + `OneHotEncoder(handle_unknown='ignore')`) + `RandomForestRegressor(n_estimators=100, max_depth=25, min_samples_leaf=2)` |
| **Training Corpus** | **31,621** cleaned country-crop rows across **26** UN FAOSTAT crops and **98** countries (`1990-2013`, `Year` dropped) |
| **Coefficient of Determination ($R^2$)** | **0.9022** on 20% holdout test split |
| **Mean Absolute Error (MAE)** | **36,003.12 hg/ha** ($\approx$ **3.60 tonnes/ha**) |
| **Root Mean Squared Error (RMSE)** | **90,174.33 hg/ha** ($\approx$ **9.02 tonnes/ha**) |
| **Target Distribution Range** | `849` to `5,239,278` hg/ha |

---

## Crop Coverage Matrix

BioVision deliberately keeps **plant-disease vision coverage** and **FAO yield-forecast coverage** separate:

- **20 Active Vision Crops (62 Classes):** `Apple` (4), `Banana` (4), `Blueberry` (1), `Cherry` (2), `Corn (Maize)` (4), `Cucumber` (2), `Grape` (4), `Mango` (8), `Orange` (1), `Peach` (2), `Pepper (Bell)` (2), `Potato` (3), `Raspberry` (1), `Rice` (3), `Soybean` (1, vision-only), `Squash` (1), `Strawberry` (2), `Tomato` (10), `Watermelon` (4), `Wheat` (3).
- **26 FAO Yield Crops (98 Countries):** `19` dual-model crops (all active vision crops *except* `Soybean`) + `7` yield-only crops (`Barley`, `Carrots and turnips`, `Dates`, `Papayas`, `Pears`, `Pineapples`, `Spinach`), which are marked **Coming Soon** for foliar vision on `/crops`.

---

## Repository Structure

```text
ai-project/
├── backend/
│   ├── main.py                      # FastAPI ASGI service, model cache, CORS, REST endpoints
│   ├── gradcam.py                   # Grad-CAM heatmap computation & OpenCV JET overlay
│   ├── requirements.txt             # Backend Python dependencies
│   ├── Dockerfile                   # Container image specification
│   └── Procfile                     # Cloud ASGI process entry point
├── frontend/
│   ├── public/                      # Optimized crop photography, hero images, sample leaves
│   └── src/
│       ├── app/                     # App Router pages (/, /crops, /diagnosis, /forecast, /reports, /metrics)
│       ├── components/              # Modular UI (brand, crops, hero, metrics, motion, navigation, story, tabs, ui, workbench)
│       ├── config/                  # API URL resolution & offline fallback schema.json
│       ├── data/                    # Crop catalog, image map, class_names.json, training benchmark JSONs
│       ├── store/useAppStore.ts     # In-memory Zustand cross-route state
│       └── types/index.ts           # Shared TypeScript interfaces
├── models/
│   ├── disease_model.keras          # Serialized EfficientNetB0 model (~29.8 MB)
│   ├── class_names.json             # Ordered 62-class taxonomy list
│   ├── yield_model.joblib           # Serialized Scikit-Learn Pipeline (~47.5 MB)
│   └── feature_schema.json          # Validated countries (98), crops (26) & numeric bounds
├── reports/
│   ├── classifier_metrics.json      # Holdout vision evaluation metrics
│   ├── yield_metrics.json           # Holdout yield evaluation metrics
│   ├── classification_report.txt    # Per-class precision, recall & F1 report
│   ├── confusion_matrix.png         # 62x62 test confusion matrix
│   ├── training_curves.png          # Two-phase accuracy learning curve
│   ├── yield_actual_vs_pred.png     # Yield parity scatter plot
│   └── yield_importance.png         # Permutation feature importance plot
├── scripts/
│   ├── build_fao_dataset.py         # Builds yield_26crops.csv from FAOSTAT + climate data
│   ├── train_classifier.py          # Trains & evaluates EfficientNetB0 classifier
│   ├── train_yield.py               # Trains & evaluates RandomForestRegressor pipeline
│   └── BioVision_Colab_Training.ipynb
├── PROJECT_AND_VIVA_GUIDE.md        # Complete A-to-Z technical walkthrough & Viva Q&A
├── README.md
└── requirements.txt
```

---

## Local Development Setup

### Prerequisites
- **Python** `3.11+`
- **Node.js** `20+` and **npm**

### 1. Start the FastAPI Backend (Port `8000`)

```bash
# From the repository root
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Verify the backend health endpoint:
- Health check: `http://127.0.0.1:8000/api/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

### 2. Start the Next.js Frontend (Port `3000`)

```bash
cd frontend
npm install
npm run dev
```

For a production build and server:

```bash
cd frontend
npx next build --webpack
npx next start -H 127.0.0.1 -p 3000
```

Open `http://127.0.0.1:3000` in your browser. By default, `frontend/src/config/api.ts` connects to `http://127.0.0.1:8000` (override via `NEXT_PUBLIC_API_URL` in `frontend/.env.local`).

### 3. Docker Deployment (Backend)

```bash
docker build -f backend/Dockerfile -t biovision-api .
docker run -p 8000:8000 biovision-api
```

---

## REST API Reference

| Method | Endpoint | Input | Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | `{ status, disease_model_loaded, yield_model_loaded, classes_count }` |
| `GET` | `/api/schema` | — | `feature_schema.json` (`Area`, `Item`, numeric min/max/median) |
| `GET` | `/api/metrics` | — | Empirical metrics from `reports/*.json` and plot availability flags |
| `GET` | `/api/reports/image/{filename}` | `filename` in `{training_curves.png, confusion_matrix.png, yield_actual_vs_pred.png, yield_importance.png}` | `image/png` binary stream |
| `POST` | `/api/diagnose` | `multipart/form-data` (`file`) | `{ top_prediction, top_3, gradcam_image, matched_fao_crop }` |
| `POST` | `/api/forecast` | `application/json` (`Area`, `Item`, `average_rain_fall_mm_per_year`, `pesticides_tonnes`, `avg_temp`) | `{ predicted_yield_hg_ha, predicted_yield_tonnes_ha, inputs }` |

### Example Forecast Request

```bash
curl -X POST http://127.0.0.1:8000/api/forecast \
  -H "Content-Type: application/json" \
  -d '{
    "Area": "India",
    "Item": "Potatoes",
    "average_rain_fall_mm_per_year": 1083,
    "pesticides_tonnes": 40000,
    "avg_temp": 24.5
  }'
```

---

## Documentation & Academic Reference

- **[PROJECT_AND_VIVA_GUIDE.md](PROJECT_AND_VIVA_GUIDE.md):** Complete A-to-Z technical reference covering model architectures, training pipelines, Grad-CAM derivations, frontend/backend code walkthroughs, and **15 detailed Viva Q&A items**.
- **Disclaimer:** Disease yield-loss penalties (`0% / -20% / -50%`) and commodity valuations in the Report Builder are illustrative agronomic scenarios rather than trained ML outputs.
