from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from prometheus_fastapi_instrumentator import Instrumentator
from backend.database import Base, SessionLocal, engine
from backend.routes import analytics_router, auth_router
from backend.services.seed import seed_database

app = FastAPI(title="AI Smart Building Intelligence API", version="1.0.0")

cors_origins_env = os.getenv("CORS_ORIGINS", "*").strip()
if cors_origins_env == "*":
    cors_origins = ["*"]
    # Wildcard origins cannot be used with credentials in CORS.
    cors_allow_credentials = False
else:
    cors_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
    cors_allow_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=cors_allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

Instrumentator(
    should_group_status_codes=True,
    should_ignore_untemplated=True,
    should_instrument_requests_inprogress=True,
    excluded_handlers=["/metrics"],
).instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

try:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)
except Exception as exc:
    raise RuntimeError(
        "Database initialization failed. For local demo, use default SQLite or start PostgreSQL via docker compose up -d."
    ) from exc

app.include_router(auth_router)
app.include_router(analytics_router)


@app.get("/")
def root():
    return {"status": "ok", "service": "smart-building-api"}
