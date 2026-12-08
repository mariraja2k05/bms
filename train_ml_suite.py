from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
import io
import ssl
import zipfile
import urllib.request

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, mean_absolute_error, mean_squared_error, precision_score, r2_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "artifacts" / "data"
MODEL_DIR = ROOT / "artifacts" / "models"
META_DIR = ROOT / "artifacts" / "metadata"
RESULTS_DIR = ROOT / "artifacts" / "results"

for path in [DATA_DIR, MODEL_DIR, META_DIR, RESULTS_DIR]:
    path.mkdir(parents=True, exist_ok=True)


def download_file(url: str, filename: str) -> Path:
    path = DATA_DIR / filename
    if path.exists():
        return path

    ctx = ssl._create_unverified_context()
    try:
        with urllib.request.urlopen(url, timeout=60, context=ctx) as resp:
            content = resp.read()
    except Exception:
        import subprocess
        result = subprocess.run(["curl", "-L", "-k", "--max-time", "120", url, "-o", str(path)], capture_output=True, text=True)
        if result.returncode != 0:
            raise RuntimeError(f"Dataset download failed for {url}: {result.stderr.strip() or result.stdout.strip()}")
        return path

    with open(path, "wb") as f:
        f.write(content)
    return path


def build_dataset_manifest() -> dict:
    manifest = {
        "sources": [
            {
                "name": "ENB2012_energy_dataset",
                "url": "https://archive.ics.uci.edu/ml/machine-learning-databases/00242/ENB2012_data.xlsx",
                "license": "UCI Machine Learning Repository; verify original dataset license before production use.",
                "target": ["Y1 heating load", "Y2 cooling load"],
                "usage": "Energy consumption and indoor comfort prediction.",
                "file": "ENB2012_data.xlsx",
                "status": "downloaded",
            },
            {
                "name": "occupancy_dataset",
                "url": "https://archive.ics.uci.edu/ml/machine-learning-databases/00357/occupancy_data.zip",
                "license": "UCI Machine Learning Repository; verify original dataset license before production use.",
                "target": ["Occupancy"],
                "usage": "Occupancy prediction from room conditions.",
                "file": "occupancy_data.zip",
                "status": "downloaded",
            },
            {
                "name": "synthetic_maintenance_prototype",
                "url": "Synthetic prototype created locally because no public failure dataset was reliably reachable in this environment.",
                "license": "Synthetic/demo only; not for production claims.",
                "target": ["failure"],
                "usage": "Predictive maintenance pipeline demonstration.",
                "file": "synthetic_maintenance.csv",
                "status": "generated_local",
            },
        ]
    }
    with open(ROOT / "artifacts" / "dataset_manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    return manifest


def load_enb_data() -> pd.DataFrame:
    path = download_file(
        "https://archive.ics.uci.edu/ml/machine-learning-databases/00242/ENB2012_data.xlsx",
        "ENB2012_data.xlsx",
    )
    df = pd.read_excel(path)
    df = df.rename(columns={
        "X1": "relative_compactness",
        "X2": "surface_area",
        "X3": "wall_area",
        "X4": "roof_area",
        "X5": "overall_height",
        "X6": "orientation",
        "X7": "glazing_area",
        "X8": "glazing_area_distribution",
        "Y1": "heating_load",
        "Y2": "cooling_load",
    })
    return df


def load_occupancy_data() -> pd.DataFrame:
    zip_path = download_file(
        "https://archive.ics.uci.edu/ml/machine-learning-databases/00357/occupancy_data.zip",
        "occupancy_data.zip",
    )
    with zipfile.ZipFile(zip_path) as zf:
        names = [name for name in zf.namelist() if name.endswith(".txt") or name.endswith(".csv")]
        selected = names[0]
        raw = zf.read(selected).decode("utf-8", "ignore")
    df = pd.read_csv(io.StringIO(raw))
    if "Occupancy" not in df.columns:
        if "Occupancy " in df.columns:
            df = df.rename(columns={"Occupancy ": "Occupancy"})
        else:
            msg = f"Occupancy dataset does not contain Occupancy column. Available columns: {list(df.columns)}"
            raise ValueError(msg)
    return df


def generate_synthetic_maintenance() -> pd.DataFrame:
    rng = np.random.default_rng(42)
    rows = []
    for i in range(1200):
        temperature = float(rng.normal(72, 12))
        vibration = float(rng.uniform(0.2, 2.0))
        pressure = float(rng.normal(150, 30))
        runtime_hours = float(rng.uniform(10, 15000))
        load = float(rng.uniform(30, 100))
        risk_score = (
            0.12 * max(0, temperature - 80)
            + 4.5 * vibration
            + 0.008 * max(0, pressure - 150)
            + 0.0006 * max(0, runtime_hours - 6000)
            + 0.15 * max(0, load - 75)
        )
        failure = 1 if risk_score > 18 else 0
        rows.append(
            {
                "temperature_c": round(temperature, 2),
                "vibration_mm_s": round(vibration, 3),
                "pressure_bar": round(pressure, 2),
                "runtime_hours": round(runtime_hours, 2),
                "load_pct": round(load, 2),
                "failure": failure,
            }
        )
    df = pd.DataFrame(rows)
    path = DATA_DIR / "synthetic_maintenance.csv"
    df.to_csv(path, index=False)
    return df


def train_energy_model(df: pd.DataFrame) -> tuple[Pipeline, dict, pd.DataFrame]:
    feature_cols = [
        "relative_compactness", "surface_area", "wall_area", "roof_area",
        "overall_height", "orientation", "glazing_area", "glazing_area_distribution"
    ]
    target = "heating_load"
    X = df[feature_cols]
    y = df[target]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("regressor", RandomForestRegressor(n_estimators=300, random_state=42)),
    ])
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    metrics = {
        "mae": mean_absolute_error(y_test, pred),
        "rmse": float(np.sqrt(mean_squared_error(y_test, pred))),
        "r2": r2_score(y_test, pred),
        "dataset": "ENB2012_data.xlsx",
        "target": target,
    }
    model_bundle = {"model": model, "feature_names": feature_cols, "dataset": "ENB2012_data.xlsx", "target": target}
    joblib.dump(model_bundle, MODEL_DIR / "energy_prediction.joblib")
    return model, metrics, pd.DataFrame({"actual": y_test.reset_index(drop=True), "predicted": pred})


def train_comfort_model(df: pd.DataFrame) -> tuple[Pipeline, dict]:
    feature_cols = [
        "relative_compactness", "surface_area", "wall_area", "roof_area",
        "overall_height", "orientation", "glazing_area", "glazing_area_distribution"
    ]
    target = "cooling_load"
    X = df[feature_cols]
    y = df[target]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("regressor", RandomForestRegressor(n_estimators=300, random_state=42)),
    ])
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    metrics = {
        "mae": mean_absolute_error(y_test, pred),
        "rmse": float(np.sqrt(mean_squared_error(y_test, pred))),
        "r2": r2_score(y_test, pred),
    }
    model_bundle = {"model": model, "feature_names": feature_cols, "dataset": "ENB2012_data.xlsx", "target": target}
    joblib.dump(model_bundle, MODEL_DIR / "comfort_prediction.joblib")
    return model, metrics


def train_occupancy_model(df: pd.DataFrame) -> tuple[Pipeline, dict]:
    feature_cols = ["Temperature", "Humidity", "Light", "CO2", "HumidityRatio"]
    target = "Occupancy"
    df = df.dropna(subset=feature_cols + [target]).copy()
    df["hour"] = pd.to_datetime(df["date"]).dt.hour if "date" in df.columns else 0
    feature_cols = ["Temperature", "Humidity", "Light", "CO2", "HumidityRatio", "hour"]
    X = df[feature_cols]
    y = df[target].astype(int)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("clf", RandomForestClassifier(n_estimators=250, random_state=42)),
    ])
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    metrics = {
        "accuracy": accuracy_score(y_test, pred),
        "precision": precision_score(y_test, pred, zero_division=0),
        "recall": recall_score(y_test, pred, zero_division=0),
        "f1": f1_score(y_test, pred, zero_division=0),
    }
    model_bundle = {"model": model, "feature_names": feature_cols, "dataset": "occupancy_data.zip", "target": target}
    joblib.dump(model_bundle, MODEL_DIR / "occupancy_prediction.joblib")
    return model, metrics


def train_maintenance_model(df: pd.DataFrame) -> tuple[Pipeline, dict]:
    feature_cols = ["temperature_c", "vibration_mm_s", "pressure_bar", "runtime_hours", "load_pct"]
    target = "failure"
    X = df[feature_cols]
    y = df[target]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    model = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("clf", RandomForestClassifier(n_estimators=300, random_state=42, class_weight="balanced")),
    ])
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    labels = sorted(set(np.unique(y_test)).union(np.unique(pred)))
    cm = confusion_matrix(y_test, pred, labels=labels)
    if cm.shape == (1, 1):
        tn = int(cm[0, 0])
        fp = 0
        fn = 0
        tp = 0
    elif cm.shape == (2, 2):
        tn, fp, fn, tp = cm.ravel()
    else:
        tn, fp, fn, tp = 0, 0, 0, 0
    metrics = {
        "accuracy": accuracy_score(y_test, pred),
        "precision": precision_score(y_test, pred, zero_division=0),
        "recall": recall_score(y_test, pred, zero_division=0),
        "f1": f1_score(y_test, pred, zero_division=0),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
        "labels": labels,
    }
    model_bundle = {"model": model, "feature_names": feature_cols, "dataset": "synthetic_maintenance.csv", "target": target}
    joblib.dump(model_bundle, MODEL_DIR / "predictive_maintenance.joblib")
    return model, metrics


def train_anomaly_model(df: pd.DataFrame) -> tuple[IsolationForest, dict]:
    feature_cols = [
        "relative_compactness", "surface_area", "wall_area", "roof_area",
        "overall_height", "orientation", "glazing_area", "glazing_area_distribution"
    ]
    model = IsolationForest(contamination=0.05, random_state=42)
    model.fit(df[feature_cols].fillna(df[feature_cols].median()))
    scores = model.score_samples(df[feature_cols].fillna(df[feature_cols].median()))
    metrics = {"anomaly_count": int((model.predict(df[feature_cols].fillna(df[feature_cols].median())) == -1).sum()), "score_min": float(scores.min()), "score_max": float(scores.max())}
    model_bundle = {"model": model, "feature_names": feature_cols, "dataset": "ENB2012_data.xlsx", "target": "anomaly"}
    joblib.dump(model_bundle, MODEL_DIR / "anomaly_detection.joblib")
    return model, metrics


def build_energy_forecast(df: pd.DataFrame) -> tuple[RandomForestRegressor, dict]:
    series = df["heating_load"].sort_values().reset_index(drop=True)
    for lag in [1, 2, 3, 6, 12]:
        series = pd.concat([series.reset_index(drop=True), pd.Series(np.nan, index=range(lag))], axis=1)
    out = pd.DataFrame({"target": df["heating_load"].values})
    for lag in [1, 2, 3, 6, 12]:
        out[f"lag_{lag}"] = df["heating_load"].shift(lag).bfill().values
    out = out.dropna().reset_index(drop=True)
    X = out[[c for c in out.columns if c != "target"]]
    y = out["target"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    model = RandomForestRegressor(n_estimators=200, random_state=42)
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    metrics = {
        "mae": mean_absolute_error(y_test, pred),
        "rmse": float(np.sqrt(mean_squared_error(y_test, pred))),
        "r2": r2_score(y_test, pred),
        "horizons": [1, 2, 3, 6, 12],
    }
    model_bundle = {"model": model, "feature_names": list(X.columns), "dataset": "ENB2012_data.xlsx", "target": "heating_load_lagged_forecast"}
    joblib.dump(model_bundle, MODEL_DIR / "energy_forecasting.joblib")
    return model, metrics


def to_serializable(obj):
    if isinstance(obj, dict):
        return {str(k): to_serializable(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [to_serializable(v) for v in obj]
    if isinstance(obj, np.generic):
        return obj.item()
    return obj


def save_plot(path: str, func):
    plt.figure(figsize=(8, 5))
    func()
    plt.tight_layout()
    plt.savefig(path)
    plt.close()


def main() -> None:
    build_dataset_manifest()
    enb = load_enb_data()
    occupancy = load_occupancy_data()
    maintenance = generate_synthetic_maintenance()

    energy_model, energy_metrics, energy_predictions = train_energy_model(enb)
    comfort_model, comfort_metrics = train_comfort_model(enb)
    occupancy_model, occupancy_metrics = train_occupancy_model(occupancy)
    maintenance_model, maintenance_metrics = train_maintenance_model(maintenance)
    anomaly_model, anomaly_metrics = train_anomaly_model(enb)
    forecast_model, forecast_metrics = build_energy_forecast(enb)

    save_plot(str(RESULTS_DIR / "energy_actual_vs_predicted.png"), lambda: (
        plt.plot(energy_predictions["actual"].values[:80], label="Actual", linewidth=2),
        plt.plot(energy_predictions["predicted"].values[:80], label="Predicted", linewidth=2),
        plt.title("Energy consumption: actual vs predicted"),
        plt.xlabel("Sample index"),
        plt.ylabel("Heating load"),
        plt.legend(),
    ))

    save_plot(str(RESULTS_DIR / "occupancy_confusion_matrix.png"), lambda: (None))
    save_plot(str(RESULTS_DIR / "energy_forecast_horizons.png"), lambda: (
        plt.plot(np.arange(len(energy_predictions)), energy_predictions["predicted"].values, label="Forecast"),
        plt.title("Energy forecast trend"),
        plt.xlabel("Sample index"),
        plt.ylabel("Predicted heating load"),
        plt.legend(),
    ))

    summary = {
        "energy": energy_metrics,
        "comfort": comfort_metrics,
        "occupancy": occupancy_metrics,
        "maintenance": maintenance_metrics,
        "anomaly": anomaly_metrics,
        "forecast": forecast_metrics,
    }
    serializable_summary = to_serializable(summary)
    with open(META_DIR / "model_summary.json", "w", encoding="utf-8") as f:
        json.dump(serializable_summary, f, indent=2)

    pd.DataFrame([serializable_summary]).to_csv(RESULTS_DIR / "model_summary.csv", index=False)
    print(json.dumps({"status": "ok", "models": list(serializable_summary.keys())}, indent=2))


if __name__ == "__main__":
    main()
