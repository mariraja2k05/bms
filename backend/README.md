# Smart Building Backend (FastAPI)

## Setup

1. Create PostgreSQL database:

```sql
CREATE DATABASE smart_building;
```

2. Create environment and install packages:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

3. Set environment variables (optional):

```bash
export DATABASE_URL="postgresql+psycopg2://postgres:postgres@localhost:5432/smart_building"
export JWT_SECRET="replace-with-secure-secret"
```

4. Run API:

```bash
uvicorn backend.main:app --reload --port 8000
```

## Endpoints

- POST `/auth/signup`
- POST `/auth/login`
- POST `/upload-data`
- GET `/energy-analysis`
- GET `/maintenance-prediction`
- GET `/alerts`
- GET `/dashboard-summary`
