# HoloTwin AI/ML Suite

This project includes a compact machine-learning suite for the HoloTwin building management system (BMS). It is intentionally additive: it does not replace the current FastAPI + React architecture and instead produces reusable models, metadata, and evaluation artifacts for future integration into the platform.

## Included deliverables

- `HoloTwin_AI_ML_Suite.ipynb` — end-to-end notebook that downloads public datasets, trains and evaluates ML models, and exports results
- `requirements-ml.txt` — Python dependencies for notebook execution and model training
- `src_ml/reusable_ml.py` — reusable prediction utilities for the trained models
- `artifacts/models/` — serialized model bundles in `.joblib` format
- `artifacts/metadata/` — model metadata and summary files
- `artifacts/results/` — plots and evaluation tables
- `artifacts/dataset_manifest.json` — source, license, and access details for the datasets used

## Modeling scope

The suite currently covers:

1. Energy prediction for building heating demand
2. Comfort prediction for cooling behavior
3. Occupancy detection from environmental sensors
4. Predictive maintenance for equipment failure risk
5. Anomaly detection for abnormal building conditions
6. Short-horizon energy forecasting

## Dataset sources

The current baseline uses a mix of public benchmark datasets and a synthetic maintenance prototype:

- ENB2012 energy dataset from the UCI Machine Learning Repository
- Occupancy detection dataset from the UCI Machine Learning Repository
- Synthetic maintenance prototype generated locally because no public equipment-failure dataset was reliably accessible in the environment

The manifest is available at `artifacts/dataset_manifest.json` and includes the source URL, target variable, usage notes, and status.

## Execution

Activate the project virtual environment and run the notebook:

```bash
cd "/Users/marirajasankar/bms "
source .venv/bin/activate
jupyter nbconvert --to notebook --execute HoloTwin_AI_ML_Suite.ipynb --inplace
```

## Notes

- The maintenance dataset is synthetic and should be treated as a demo/prototype baseline until a production-grade failure dataset is connected.
- The notebook intentionally uses public datasets and a safe SSL fallback in this environment to keep the workflow reproducible.
- Model outputs are saved under `artifacts/` so they can be re-used by the backend or later connected to live telemetry.
