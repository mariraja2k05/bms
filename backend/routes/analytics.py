from datetime import datetime, timedelta
import io
import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import desc
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Alert, Building, EnergyData, EquipmentData, User
from backend.services.ai_engine import (
    energy_analysis,
    maintenance_prediction,
    parse_energy_csv,
    synthesize_live_updates,
    train_reference_models,
)
from backend.services.security import get_current_user

router = APIRouter(tags=["analytics"])


def _load_energy_df(db: Session) -> pd.DataFrame:
    rows = (
        db.query(EnergyData.floor_number, EnergyData.energy_kwh, EnergyData.recorded_at)
        .order_by(EnergyData.recorded_at.asc())
        .all()
    )
    return pd.DataFrame(rows, columns=["floor", "energy_kwh", "timestamp"])


def _load_equipment_df(db: Session) -> pd.DataFrame:
    rows = (
        db.query(EquipmentData.equipment_type, EquipmentData.vibration, EquipmentData.temperature, EquipmentData.health_score)
        .order_by(EquipmentData.recorded_at.asc())
        .all()
    )
    return pd.DataFrame(rows, columns=["equipment_type", "vibration", "temperature", "health_score"])


@router.post("/upload-data")
async def upload_data(file: UploadFile = File(...), db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()
    df = parse_energy_csv(content)

    building = db.query(Building).first()
    if not building:
        raise HTTPException(status_code=400, detail="No building found")

    now = datetime.utcnow()
    for _, row in df.iterrows():
        db.add(
            EnergyData(
                building_id=building.id,
                floor_number=int(row["floor"]),
                energy_kwh=float(row["energy_kwh"]),
                cost_inr=float(row["energy_kwh"]) * 12.8,
                recorded_at=now,
            )
        )

    db.commit()
    return {"message": "Data uploaded", "rows_processed": int(df.shape[0])}


@router.get("/energy-analysis")
def get_energy_analysis(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    df = _load_energy_df(db)
    if df.empty:
        raise HTTPException(status_code=404, detail="No energy data available")
    return energy_analysis(df)


@router.get("/maintenance-prediction")
def get_maintenance_prediction(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    df = _load_equipment_df(db)
    if df.empty:
        raise HTTPException(status_code=404, detail="No equipment data available")
    return maintenance_prediction(df)


@router.get("/alerts")
def get_alerts(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    rows = db.query(Alert).order_by(desc(Alert.created_at)).limit(12).all()
    return [
        {
            "id": item.id,
            "severity": item.severity,
            "message": item.message,
            "source": item.source,
            "created_at": item.created_at.isoformat(),
        }
        for item in rows
    ]


@router.get("/dashboard-summary")
def get_dashboard_summary(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    last_24h = datetime.utcnow() - timedelta(hours=24)
    energy_total = (
        db.query(EnergyData)
        .filter(EnergyData.recorded_at >= last_24h)
        .all()
    )
    alerts = db.query(Alert).count()

    total_energy = sum(item.energy_kwh for item in energy_total)
    total_cost = sum(item.cost_inr for item in energy_total)

    latest_equipment = (
        db.query(EquipmentData)
        .order_by(desc(EquipmentData.recorded_at))
        .limit(1)
        .first()
    )
    baseline_health = float(latest_equipment.health_score) if latest_equipment else 82.0

    live = synthesize_live_updates(total_energy / 24 if total_energy else 62.0, baseline_health)

    trend_rows = (
        db.query(EnergyData.recorded_at, EnergyData.energy_kwh)
        .order_by(desc(EnergyData.recorded_at))
        .limit(12)
        .all()
    )

    trend = [
        {
            "time": t.recorded_at.strftime("%H:%M"),
            "value": round(float(t.energy_kwh), 2),
        }
        for t in reversed(trend_rows)
    ]

    return {
        "total_energy_usage": round(total_energy, 2),
        "active_alerts": alerts,
        "cost_estimation_inr": round(total_cost, 2),
        "live_energy": live["energy"],
        "live_system_health": live["system_health"],
        "ai_insight": "Reduce AC load by 12% to save INR 25k/month",
        "trend": trend,
    }


@router.get("/model-status")
def get_model_status(_: User = Depends(get_current_user)):
    return train_reference_models()
