# BioVision — Complete Technical, Code & Viva Preparation Guide

**Version:** 2.0 | **Stack:** Next.js 16.4.6 (React 19, Tailwind CSS v4) + FastAPI + TensorFlow (EfficientNetB0) + Scikit-Learn (RandomForestRegressor)

This guide covers every aspect of **BioVision** from A to Z: problem statement, system architecture, file-by-file codebase walkthrough, both machine learning models, Grad-CAM explainability, REST API contracts, frontend state management, empirical evaluation benchmarks, and **15 detailed Viva Q&A items**. Every metric, file path, hyperparameter, and class label has been verified directly against the repository.

---

## 1. Project Overview & Problem Statement

Modern agriculture faces two tightly coupled challenges:
1. **Foliar Disease Vulnerability:** Delayed or inaccurate identification of plant leaf diseases causes preventable crop loss and excessive or mistargeted pesticide spraying.
2. **Agro-Climatic Yield Uncertainty:** Changing rainfall, mean temperature, regional soil/climate baselines, and chemical input levels make seasonal harvest planning difficult.

**BioVision** unifies both domains in one decoupled web platform:
- **Foliar Pathology Vision (`EfficientNetB0` + Grad-CAM):** Classifies a leaf photograph across **62 classes spanning 20 crops** (`96.56%` holdout test accuracy) and generates a real-time **Grad-CAM** saliency overlay showing which leaf lesions drove the prediction.
- **Agro-Climatic Yield Forecaster (`RandomForestRegressor`):** Predicts expected harvest yield (`hg/ha` and `tonnes/ha`) across **26 UN FAOSTAT crops and 98 countries** (`R² = 0.9022` on `31,621` historical records).
- **Combined Report Builder:** Maps the diagnosed leaf crop to its matching UN FAOSTAT crop (when supported by both models), combines the diagnosis and yield forecast, and renders a printable field assessment dossier.

> **Key Viva Fact — Why 20, 26, and 27 Crops Differ:**
> BioVision runs **two independent models trained on two separate datasets**.
> **20 Active Vision Crops (62 classes)** are supported by `models/disease_model.keras`.
> **26 FAO Yield Crops (98 countries)** are supported by `models/yield_model.joblib`.
> Across the **27 total crops** in the catalog: **19** crops are supported by both models, **1** crop (**Soybean**) is vision-only (not in FAO yield), and **7** crops (**Barley**, **Carrots and turnips**, **Dates**, **Papayas**, **Pears**, **Pineapples**, **Spinach**) are yield-only ("Coming Soon" in vision).

---

## 2. End-to-End System Architecture

```text
Next.js 16.4.6 Frontend (React 19, Tailwind CSS v4, Motion, Lenis, Zustand)
  |-- /            Editorial Overview & Pipeline Story (BioHero, Capabilities, Pinned Pipeline)
  |-- /crops       27-Crop Photographic Index (Search, Category/Status Filters, Portal Modal)
  |-- /diagnosis   Leaf Specimen Upload, Top-3 Softmax Probabilities & Grad-CAM Inspector
  |-- /forecast    UN FAOSTAT Yield Forecaster (98 Countries x 26 Crops, Bounded Sliders)
  |-- /reports     Combined Printable Assessment Dossier & Illustrative Loss Scenario
  `-- /metrics     Empirical Model Benchmarks, Training Curves & 62x62 Confusion Matrix
         |
         |  HTTP REST (JSON & Multipart FormData via src/config/api.ts)
         v
FastAPI ASGI Backend (backend/main.py + backend/gradcam.py)
  |-- GET  /api/health                  -> Model load flags & class count (62)
  |-- GET  /api/schema                  -> feature_schema.json (Area, Item, numeric bounds)
  |-- GET  /api/metrics                 -> Empirical JSON metrics + plot availability
  |-- GET  /api/reports/image/{file}    -> PNG plots from reports/
  |-- POST /api/diagnose                -> EfficientNetB0 inference + Grad-CAM + FAO crop match
  `-- POST /api/forecast                -> Scikit-learn RandomForest Pipeline prediction
```

---

## 3. Complete Repository Structure

```text
ai-project/
|-- backend/
|   |-- main.py                 # FastAPI app, startup model loading, CORS, all 6 REST endpoints
|   |-- gradcam.py              # find_last_conv_layer, make_gradcam_heatmap, overlay_heatmap
|   |-- requirements.txt        # fastapi, uvicorn, tensorflow, scikit-learn, joblib, pillow, numpy, pandas
|   |-- Dockerfile              # Container build configuration
|   `-- Procfile                # Cloud process command (uvicorn)
|-- frontend/
|   |-- public/                 # Static crop photos, hero visuals, sample leaves, OG image
|   `-- src/
|       |-- app/                # Next.js 16 App Router pages (/, /crops, /diagnosis, /forecast, /reports, /metrics)
|       |-- components/
|       |   |-- brand/          # BioVisionMark, BioVisionWordmark, BrandedLoading
|       |   |-- crops/          # CropCoverageSection, CropDetailDialog (Portal), CropPreviewSection
|       |   |-- hero/           # BioHero (editorial split-screen hero)
|       |   |-- metrics/        # ConfusionMatrixDialog (full-screen 62x62 matrix inspector)
|       |   |-- motion/         # IntroAnimation, Reveal
|       |   |-- navigation/     # FloatingNavbar (desktop pill, mobile bar, live /api/health indicator)
|       |   |-- story/          # CapabilitiesSection, HowItThinksPinned, FinalCtaSection
|       |   |-- tabs/           # DiagnosisTab, YieldTab, ReportTab, MetricsTab
|       |   |-- ui/             # Badge, Button, CircularConfidenceGauge, CountUp, SearchableSelect
|       |   `-- workbench/      # WorkbenchHeader
|       |-- config/
|       |   |-- api.ts          # API_BASE_URL (http://127.0.0.1:8000 or NEXT_PUBLIC_API_URL)
|       |   `-- schema.json     # Offline fallback schema matching models/feature_schema.json
|       |-- data/               # crops_catalog.ts, crop_images.ts, class_names.json, training JSONs
|       |-- store/useAppStore.ts# In-memory Zustand store (shared across tabs, resets on reload)
|       `-- types/index.ts      # TypeScript interfaces for API requests/responses & CropInfo
|-- models/
|   |-- disease_model.keras     # Trained EfficientNetB0 Keras weights (~29.8 MB)
|   |-- class_names.json        # Ordered 62-class taxonomy list
|   |-- yield_model.joblib      # Trained Scikit-learn RandomForest Pipeline (~47.5 MB)
|   `-- feature_schema.json     # 98 countries, 26 crops, numeric min/max/median bounds
|-- reports/
|   |-- classifier_metrics.json # Test accuracy (0.9656), macro F1 (0.9688), 62 classes, 4,249 test images
|   |-- yield_metrics.json      # Test R² (0.9022), MAE (36,003.12), RMSE (90,174.33), 31,621 rows
|   |-- classification_report.txt
|   |-- confusion_matrix.png
|   |-- training_curves.png
|   |-- yield_actual_vs_pred.png
|   `-- yield_importance.png
`-- scripts/
    |-- build_fao_dataset.py    # Merges FAOSTAT crop yields with World Bank/FAO climate records
    |-- train_classifier.py     # Two-phase EfficientNetB0 training, curves, confusion matrix & export
    |-- train_yield.py          # RandomForestRegressor Pipeline training & permutation importance
    `-- BioVision_Colab_Training.ipynb
```

---

## 4. Model 1: Foliar Pathology Vision Classifier (`EfficientNetB0`)

### 4.1 Dataset Loading & Augmentation (`scripts/train_classifier.py`)
- **Splits:** Loaded from `data/split/train`, `data/split/val`, and `data/split/test` using `keras.utils.image_dataset_from_directory` with `image_size=(224, 224)`, `batch_size=32`, and `seed=42`.
- **Training-Only Data Augmentation:**
  - `layers.RandomFlip('horizontal_and_vertical')`
  - `layers.RandomRotation(0.1)`
  - `layers.RandomZoom(0.1)`
  - `layers.RandomContrast(0.1)`
- **Pipeline Prefetching:** `.prefetch(tf.data.AUTOTUNE)` overlaps CPU preprocessing with accelerator training.
- **Pixel Scaling:** `EfficientNetB0` in Keras embeds its own internal normalization layers, so both training (`train_classifier.py`) and inference (`backend/main.py`) feed `[0, 255]` `float32` RGB tensors directly.

### 4.2 Architecture & Two-Phase Transfer Learning
- **Base Backbone:** `keras.applications.EfficientNetB0(include_top=False, weights='imagenet', input_shape=(224, 224, 3))`
- **Custom Classification Head:**
  1. `GlobalAveragePooling2D()` — collapses spatial `7x7x1280` feature maps into a `1280`-dim vector with zero trainable parameters, preventing overfitting.
  2. `Dropout(0.3)` — drops 30% of activations during training for regularization.
  3. `Dense(62, activation='softmax')` — outputs class probabilities summing to `1.0`.
- **Phase 1 — Head Warmup (`EPOCHS_HEAD = 5`):**
  - Freezes `base.trainable = False`.
  - Compiles with `Adam(learning_rate=1e-3)` and `sparse_categorical_crossentropy`.
- **Phase 2 — Fine-Tuning (`EPOCHS_FINE = 8`):**
  - Unfreezes only the **top 30 layers** (`base.layers[-30:]`), while **keeping `BatchNormalization` layers frozen** so pretrained running mean/variance statistics remain stable.
  - Compiles with `Adam(learning_rate=1e-5)` (100x smaller LR) to refine high-level botanical features gently.
- **Callbacks:** `EarlyStopping(patience=3, restore_best_weights=True)` and `ReduceLROnPlateau(factor=0.3, patience=1)`.

### 4.3 Empirical Holdout Benchmarks (`reports/classifier_metrics.json`)
| Metric | Verified Value | Details |
| :--- | :--- | :--- |
| **Test Accuracy** | **96.56%** (`0.9656`) | Evaluated on unseen `test` partition |
| **Macro F1-Score** | **96.88%** (`0.9688`) | Unweighted mean F1 across all 62 classes |
| **Number of Classes** | **62** | Across 20 active agricultural crop species |
| **Holdout Test Images** | **4,249** | Strictly excluded from training and validation |

### 4.4 Complete 62-Class Taxonomy (`models/class_names.json`)
| Crop (20 Active) | Classes | Exact Model Class Labels |
| :--- | :---: | :--- |
| **Apple** | 4 | `Apple_scab`, `Black_rot`, `Cedar_apple_rust`, `healthy` |
| **Banana** | 4 | `Cordana`, `Pestalotiopsis`, `Sigatoka`, `healthy` |
| **Blueberry** | 1 | `healthy` |
| **Cherry** | 2 | `Powdery_mildew`, `healthy` |
| **Corn (Maize)** | 4 | `Cercospora_leaf_spot Gray_leaf_spot`, `Common_rust_`, `Northern_Leaf_Blight`, `healthy` |
| **Cucumber** | 2 | `Diseased`, `healthy` |
| **Grape** | 4 | `Black_rot`, `Esca_(Black_Measles)`, `Leaf_blight_(Isariopsis_Leaf_Spot)`, `healthy` |
| **Mango** | 8 | `Anthracnose`, `Bacterial_canker`, `Cutting_weevil`, `Die_back`, `Gall_midge`, `Powdery_mildew`, `Sooty_mould`, `healthy` |
| **Orange** | 1 | `Haunglongbing_(Citrus_greening)` |
| **Peach** | 2 | `Bacterial_spot`, `healthy` |
| **Pepper (Bell)** | 2 | `Bacterial_spot`, `healthy` |
| **Potato** | 3 | `Early_blight`, `Late_blight`, `healthy` |
| **Raspberry** | 1 | `healthy` |
| **Rice** | 3 | `Bacterial_leaf_blight`, `Brown_spot`, `Leaf_smut` |
| **Soybean** | 1 | `healthy` *(Vision-only; not in FAO yield)* |
| **Squash** | 1 | `Powdery_mildew` |
| **Strawberry** | 2 | `Leaf_scorch`, `healthy` |
| **Tomato** | 10 | `Bacterial_spot`, `Early_blight`, `Late_blight`, `Leaf_Mold`, `Septoria_leaf_spot`, `Spider_mites Two-spotted_spider_mite`, `Target_Spot`, `Tomato_Yellow_Leaf_Curl_Virus`, `Tomato_mosaic_virus`, `healthy` |
| **Watermelon** | 4 | `Anthracnose`, `Downy_mildew`, `Mosaic_virus`, `healthy` |
| **Wheat** | 3 | `Septoria`, `Stripe_rust`, `healthy` |

*(Yield-only crops in `models/feature_schema.json`: `Barley`, `Carrots and turnips`, `Dates`, `Papayas`, `Pears`, `Pineapples`, `Spinach`.)*

---

## 5. Explainable AI: Grad-CAM (`backend/gradcam.py`)

Grad-CAM (**Gradient-weighted Class Activation Mapping**) explains *why* the CNN predicted a disease by highlighting the leaf regions with the strongest positive gradient contribution:

1. **Target Layer Discovery (`find_last_conv_layer`):** Searches `model.layers` in reverse for the last 4D convolutional layer (`top_conv` in `EfficientNetB0`).
2. **Gradient Tape Attribution (`make_gradcam_heatmap`):**
   - Builds a dual-output graph returning `[conv_layer.output, model.output]`.
   - Computes gradients of the target class score `y^c` with respect to each convolutional feature map `A^k` using `tf.GradientTape()`.
   - Averages gradients spatially over height `H` and width `W` to obtain channel importance weights: `alpha_k = (1 / (H x W)) * sum_i sum_j (dy^c / dA_ij^k)`.
   - Computes the weighted sum of feature maps, applies `ReLU` (`tf.maximum(heat, 0)`) to keep only positive evidence, and normalizes to `[0, 1]`.
3. **Thermal Overlay (`overlay_heatmap`):** Resizes the heatmap to `224x224` with `cv2.resize`, applies `cv2.COLORMAP_JET`, converts `BGR -> RGB`, and blends `60%` original leaf + `40%` heatmap.

---

## 6. Model 2: Agro-Climatic Yield Forecaster (`RandomForestRegressor`)

### 6.1 Dataset Construction (`scripts/build_fao_dataset.py`)
- Extracts `(Area, Year, average_rain_fall_mm_per_year, pesticides_tonnes, avg_temp)` from `yield.csv`.
- Streams the UN FAOSTAT normalized CSV in `250,000`-row chunks, keeping `Element == 'Yield'` for the `26` target crops.
- Converts FAO `kg/ha` to `hg/ha` (`Value * 10`) and inner-joins on `['Area', 'Year']`.
- Drops `Year` during training (`DROP_COLS = ['Unnamed: 0', 'Year']`) so the model learns climate, input, and regional relationships instead of memorizing historical calendar years.

### 6.2 Preprocessing & Pipeline (`scripts/train_yield.py`)
- **Cleaned Dataset:** `31,621` rows across `26` crops and `98` countries.
- **Split:** `80%` train / `20%` test (`random_state=42`).
- **`ColumnTransformer` (`pre`):**
  - Numeric (`average_rain_fall_mm_per_year`, `pesticides_tonnes`, `avg_temp`): `SimpleImputer(strategy='median')`
  - Categorical (`Area`, `Item`): `SimpleImputer(strategy='most_frequent')` -> `OneHotEncoder(handle_unknown='ignore')`
- **Regressor:** `RandomForestRegressor(n_estimators=100, max_depth=25, min_samples_leaf=2, random_state=42, n_jobs=-1)`
- **Unified `Pipeline([('pre', pre), ('model', reg)])`:** Prevents data leakage and guarantees identical encoding at serving time.

### 6.3 Holdout Test Metrics (`reports/yield_metrics.json`)
| Metric | Verified Value | Interpretation |
| :--- | :--- | :--- |
| **Test R² Score** | **0.9022** | Explains ~90.22% of unseen yield variance |
| **Test MAE** | **36,003.12 hg/ha** | ~3.60 tonnes/ha average absolute error |
| **Test RMSE** | **90,174.33 hg/ha** | ~9.02 tonnes/ha (amplified by high-tonnage crops) |
| **Target Range** | **849 - 5,239,278 hg/ha** | From low-mass grains to dense tubers/fruits |

---

## 7. Backend API, Frontend State & Report Synthesis

### 7.1 FastAPI REST API (`backend/main.py`)
| Method & Endpoint | Request Input | Response / Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | None | `{ status, disease_model_loaded, yield_model_loaded, classes_count }` |
| `GET /api/schema` | None | Returns `models/feature_schema.json` (98 countries, 26 crops, numeric min/max/median) |
| `GET /api/metrics` | None | Returns `classifier_metrics.json`, `yield_metrics.json`, and plot availability booleans |
| `GET /api/reports/image/{filename}` | Path param (`training_curves.png`, `confusion_matrix.png`, `yield_actual_vs_pred.png`, `yield_importance.png`) | Streams PNG image from `reports/` |
| `POST /api/diagnose` | Multipart `file` image | Runs `EfficientNetB0` + Grad-CAM; returns `top_prediction`, `top_3`, `gradcam_image`, `matched_fao_crop` |
| `POST /api/forecast` | JSON `{ Area, Item, average_rain_fall_mm_per_year, pesticides_tonnes, avg_temp }` | Runs `yield_pipe.predict(df)`; returns `predicted_yield_hg_ha` and `predicted_yield_tonnes_ha` |

### 7.2 Frontend Architecture (`frontend/src/`)
- **In-Memory Session Store (`useAppStore.ts`):** Uses Zustand without `localStorage`/`sessionStorage` persistence — preserves active diagnosis and yield results when navigating between `/diagnosis`, `/forecast`, and `/reports`, and automatically resets to a clean state on full browser reload.
- **Crop Detail Modal (`CropDetailDialog.tsx`):** Rendered via `createPortal(..., document.body)` at `z-[100]` with `data-lenis-prevent` and body scroll lock so the footer never overlaps the dialog and mouse wheel scrolling works inside the modal.
- **Report Cross-Synthesis (`ReportTab.tsx`):** When the diagnosed crop matches the forecasted FAO crop (`cropMatches === true`), applies an **illustrative heuristic penalty** (`0%` healthy, `20%` early/spot, `50%` severe blight/rot) and scales by `cultivatedHectares` (`1-250 ha`) using a reference USD/tonne table. The UI explicitly marks these penalties and valuations as illustrative scenarios, not ML outputs.

---

## 8. Detailed Viva Preparation (15 Questions & Model Answers)

### Q1. What problem does BioVision solve, and why combine vision and yield forecasting?
BioVision bridges plant pathology (leaf-level diagnosis) and macro-agronomy (country/climate yield forecasting) in one platform. Diagnosing a disease alone does not tell a farmer the expected harvest scale, while forecasting yield alone ignores active field disease stress.

### Q2. Why did you choose `EfficientNetB0` over a custom CNN, VGG16, or ResNet50?
Training a deep CNN from scratch on leaf images risks overfitting and requires heavy compute. `EfficientNetB0` uses **compound scaling** (jointly balancing depth, width, and resolution) and **MBConv inverted residual blocks**, achieving **96.56% accuracy** with a compact **29.8 MB** `.keras` model and fast CPU inference (compared to ~500+ MB for VGG16).

### Q3. Why train EfficientNetB0 in two phases, and why keep `BatchNormalization` frozen during fine-tuning?
In **Phase 1**, freezing the ImageNet backbone lets the randomly initialized `Dense(62)` head learn without corrupting pretrained edge/texture filters. In **Phase 2**, unfreezing only the top 30 layers with `lr=1e-5` adapts high-level botanical features. Keeping `BatchNormalization` frozen prevents small batches (`32`) from destabilizing ImageNet's learned running mean and variance.

### Q4. Why does `backend/main.py` pass `[0, 255]` RGB arrays to `EfficientNetB0` without dividing by `255.0`?
Keras `EfficientNetB0` includes built-in rescaling layers inside the model graph itself. Passing `[0, 255]` `float32` RGB tensors in both training (`train_classifier.py`) and serving (`main.py`) guarantees identical preprocessing.

### Q5. What is `GlobalAveragePooling2D` and why use it instead of `Flatten`?
`GlobalAveragePooling2D` averages each `7x7` feature map into a single number (`1280` values total), whereas `Flatten` would produce `7 x 7 x 1280 = 62,720` features and millions of dense parameters, which increases overfitting and model size.

### Q6. How does Grad-CAM work, and why is it important in an agricultural AI tool?
Grad-CAM computes the gradient of the predicted class score with respect to the last convolutional layer (`top_conv`), averages gradients spatially into channel weights, and takes a ReLU-gated weighted sum of feature maps. It provides **visual explainability**, confirming the model looks at leaf lesions/spots rather than background soil or lighting.

### Q7. Why use `RandomForestRegressor` for yield forecasting instead of Linear Regression or a Deep Neural Network?
Crop yield depends on **non-linear interactions** (e.g., optimal temperature/rainfall varies sharply across Potatoes, Rice, and Dates). Linear regression underfits non-linear interactions, while deep networks require extensive tuning on tabular data. `RandomForestRegressor` naturally models non-linearities and one-hot categories, reduces variance via bagging (`100` trees), and reaches **`R² = 0.9022`**.

### Q8. Why is `MAE` ~3.60 t/ha (`36,003 hg/ha`) while `RMSE` is ~9.02 t/ha (`90,174 hg/ha`)?
The 26 FAO crops span `849` to `5,239,278 hg/ha` (from cereals at ~2-5 t/ha to heavy tubers/fruits like Potatoes, Tomatoes, and Watermelons). Because RMSE squares errors before averaging, large absolute residuals on high-tonnage crops inflate RMSE more than MAE.

### Q9. Why did you drop `Year` from the yield dataset before training?
Including `Year` (`1990-2013`) would let the model memorize historical year trends and fail on future years. Dropping `Year` forces predictions to rely strictly on **country (`Area`), crop (`Item`), rainfall, pesticide usage, and mean temperature**.

### Q10. How did you prevent data leakage in both models?
- **Vision:** Strict directory separation (`train`, `val`, `test`); augmentation is applied only to `train_ds`, and final metrics are measured on `4,249` unseen test leaves.
- **Yield:** `train_test_split` (`80/20`) is performed **before** fitting the `ColumnTransformer` inside the Scikit-learn `Pipeline`, so imputation medians and one-hot categories are learned only from `X_train`.

### Q11. What happens if a new country or crop appears during inference?
`OneHotEncoder(handle_unknown='ignore')` inside the saved Scikit-learn `Pipeline` prevents runtime crashes by encoding unseen categories as all-zero vectors, while `SimpleImputer` handles missing numeric values. In the UI, `feature_schema.json` restricts selections to the `98` trained countries and `26` trained crops.

### Q12. Why are there 20 active vision crops, 26 FAO yield crops, and 27 total crops?
The two models are trained on separate datasets: `19` crops overlap in both systems, `Soybean` is vision-only (not in the 26 FAO crops), and `7` crops (`Barley`, `Carrots and turnips`, `Dates`, `Papayas`, `Pears`, `Pineapples`, `Spinach`) are FAO yield-only.

### Q13. Why does BioVision load models once at FastAPI startup instead of inside each request?
Loading `disease_model.keras` (~29.8 MB) and `yield_model.joblib` (~47.5 MB) takes several seconds. Loading them once at module startup keeps `/api/diagnose` and `/api/forecast` fast for every request.

### Q14. Why does Zustand keep session state in memory without `sessionStorage`?
Keeping `useAppStore` in memory preserves diagnosis and yield data when switching routes (`/diagnosis` -> `/forecast` -> `/reports`) during a workflow, while ensuring a full browser refresh starts completely clean with no stale results.

### Q15. What are the main limitations of BioVision and how could it be extended?
1. **Closed-world softmax:** EfficientNetB0 always assigns probabilities summing to 1 across 62 known classes, so non-leaf photos are mapped to the closest class.
2. **Historical climate scope:** FAOSTAT records cover 1990-2013 and omit soil NPK, irrigation, and cultivar genetics.
3. **Heuristic report penalty:** The `0% / -20% / -50%` disease penalties in `ReportTab.tsx` are illustrative scenarios, not predictions from a trained disease-severity-to-yield model.
