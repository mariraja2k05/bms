import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_DIR = ARTIFACTS_DIR / "models"


def _load_model(name: str):
    path = MODEL_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Model artifact not found: {path}")
    return joblib.load(path)


def _feature_payload(payload: dict, required: list[str]):
    missing = [col for col in required if col not in payload]
    if missing:
        raise ValueError(f"Missing required feature(s): {missing}")
    row = {col: float(payload[col]) for col in required}
    return pd.DataFrame([row])


def predict_energy(input_data: dict) -> dict:
    model_bundle = _load_model("energy_prediction.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    pred = float(model_bundle["model"].predict(df)[0])
    return {
        "model": "energy_prediction.joblib",
        "prediction_kwh": round(pred, 3),
        "unit": "kWh",
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def predict_maintenance(input_data: dict) -> dict:
    model_bundle = _load_model("predictive_maintenance.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    probability = float(model_bundle["model"].predict_proba(df)[0, 1])
    label = "failure_risk" if probability >= 0.5 else "healthy"
    return {
        "model": "predictive_maintenance.joblib",
        "failure_probability": round(probability, 4),
        "risk_label": label,
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def detect_anomalies(input_data: dict) -> dict:
    model_bundle = _load_model("anomaly_detection.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    score = float(model_bundle["model"].score_samples(df)[0])
    prediction = int(model_bundle["model"].predict(df)[0])
    return {
        "model": "anomaly_detection.joblib",
        "anomaly_score": round(score, 4),
        "is_anomaly": bool(prediction == -1),
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def optimize_hvac(input_data: dict) -> dict:
    target_temp = float(input_data.get("target_temperature_c", 23.0))
    current_temp = float(input_data.get("current_temperature_c", 25.5))
    occupancy = float(input_data.get("occupancy", 0.0))
    comfort_band = (21.0, 25.0)
    recommended_temp = max(comfort_band[0], min(comfort_band[1], target_temp))
    if occupancy > 0.5:
        recommended_temp = max(comfort_band[0], min(comfort_band[1], current_temp - 0.8))
    baseline_energy = float(input_data.get("baseline_energy_kwh", 120.0))
    reduction = float(max(0.0, (current_temp - recommended_temp) * 2.2))
    estimated_energy = max(0.0, baseline_energy - reduction)
    return {
        "model": "hvac_optimization",
        "baseline_temperature_c": round(current_temp, 2),
        "recommended_temperature_c": round(recommended_temp, 2),
        "baseline_energy_kwh": round(baseline_energy, 2),
        "estimated_energy_kwh": round(estimated_energy, 2),
        "estimated_savings_kwh": round(max(0.0, baseline_energy - estimated_energy), 2),
        "comfort_constraint": "within 21-25C comfort band",
        "status": "simulation_only",
    }


def predict_occupancy(input_data: dict) -> dict:
    model_bundle = _load_model("occupancy_prediction.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    pred = int(model_bundle["model"].predict(df)[0])
    prob = float(model_bundle["model"].predict_proba(df)[0, 1])
    return {
        "model": "occupancy_prediction.joblib",
        "occupied_probability": round(prob, 4),
        "predicted_occupied": bool(pred == 1),
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def predict_comfort(input_data: dict) -> dict:
    model_bundle = _load_model("comfort_prediction.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    pred = float(model_bundle["model"].predict(df)[0])
    return {
        "model": "comfort_prediction.joblib",
        "predicted_comfort_score": round(pred, 3),
        "unit": "comfort_index",
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def forecast_energy(input_data: dict) -> dict:
    model_bundle = _load_model("energy_forecasting.joblib")
    feature_names = model_bundle["feature_names"]
    df = pd.DataFrame([input_data], columns=feature_names)
    pred = float(model_bundle["model"].predict(df)[0])
    return {
        "model": "energy_forecasting.joblib",
        "forecast_kwh": round(pred, 3),
        "unit": "kWh",
        "timestamp": pd.Timestamp.utcnow().isoformat(),
        "status": "ok",
    }


def answer_building_question(question: str, context: dict | None = None) -> dict:
    q = question.lower()
    context = context or {}
    responses = {
        "energy": "Energy demand is estimated from the current building conditions and the trained energy model.",
        "occupancy": "Occupancy is estimated from time, room conditions, and environmental sensor context.",
        "maintenance": "Maintenance risk reflects the probability of failure based on operating conditions and equipment signals.",
        "anomaly": "Anomaly detection highlights readings far from normal operating conditions.",
        "comfort": "Comfort prediction estimates how closely the indoor environment matches an acceptable thermal range.",
    }
    for key, text in responses.items():
        if key in q:
            return {"answer": text, "status": "ok", "context": context}
    return {
        "answer": "I can summarize model outputs for energy, occupancy, maintenance, comfort, or anomalies. Please ask one of those questions.",
        "status": "ok",
        "context": context,
    }
