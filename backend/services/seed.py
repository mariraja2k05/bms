from datetime import datetime, timedelta
from random import randint, uniform, choice
from sqlalchemy.orm import Session
from backend.models import Alert, Building, EnergyData, EquipmentData, User
from backend.services.security import hash_password


EQUIPMENT_TYPES = ["elevator", "hvac", "pumps"]


def seed_database(db: Session) -> None:
    if db.query(User).first():
        return

    user = User(email="admin@smartbms.ai", hashed_password=hash_password("admin123"), full_name="Platform Admin")
    db.add(user)
    db.flush()

    building = Building(name="Nexus Tower", location="Chennai", owner_id=user.id)
    db.add(building)
    db.flush()

    now = datetime.utcnow()
    for i in range(72):
        for floor in range(1, 6):
            ts = now - timedelta(hours=72 - i)
            base = 58 + floor * 4
            fluctuation = uniform(-6, 8)
            kwh = max(25, base + fluctuation)
            db.add(
                EnergyData(
                    building_id=building.id,
                    floor_number=floor,
                    energy_kwh=round(kwh, 2),
                    cost_inr=round(kwh * 12.8, 2),
                    recorded_at=ts,
                )
            )

    for i in range(80):
        ts = now - timedelta(hours=80 - i)
        equipment = choice(EQUIPMENT_TYPES)
        db.add(
            EquipmentData(
                building_id=building.id,
                equipment_type=equipment,
                vibration=round(uniform(0.2, 1.5), 3),
                temperature=round(uniform(24, 82), 2),
                health_score=randint(55, 98),
                recorded_at=ts,
            )
        )

    base_alerts = [
        Alert(building_id=building.id, severity="warning", source="energy", message="Floor 3 consuming 18% excess energy"),
        Alert(building_id=building.id, severity="critical", source="maintenance", message="Elevator failure risk in 7 days"),
    ]
    for alert in base_alerts:
        db.add(alert)

    db.commit()
