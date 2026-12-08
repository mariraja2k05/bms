# AI Smart Building Intelligence Platform

Production-level full-stack prototype for:

- Digital Twin visualization (Three.js)
- AI-based energy optimization
- Predictive maintenance
- Real-time monitoring dashboard

## Stack

- Frontend: React + Tailwind CSS + Framer Motion + Recharts + Three.js
- Backend: FastAPI + Pandas + NumPy + Scikit-learn
- Database: SQLite (default local demo) or PostgreSQL
- Auth: JWT

## Database Modes

- Default local mode: SQLite file at `smart_building.db` (no setup required).
- Optional PostgreSQL mode: run PostgreSQL and set `DATABASE_URL` before starting backend.

## Project Structure

- `src/components`
- `src/pages`
- `src/services`
- `backend/main.py`
- `backend/routes`
- `backend/models`
- `backend/services`

## Optional: Run PostgreSQL

```bash
docker compose up -d
```

Use PostgreSQL by setting:

```bash
export DATABASE_URL="postgresql+psycopg2://postgres:postgres@localhost:5432/smart_building"
```

## Monitoring (Prometheus + Grafana)

The compose stack now includes Prometheus and Grafana for backend API metrics.

Start all services:

```bash
docker compose up -d
```

Access endpoints:

- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000` (login: `admin` / `admin`)
- FastAPI metrics endpoint: `http://localhost:8000/metrics`

Grafana is pre-provisioned with a Prometheus datasource pointing to the local Prometheus service.

## Run Backend

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

API base URL: `http://localhost:8000`

## Run Frontend

```bash
npm install
npm run dev
```

Open `http://localhost:4173`

If login still fails in browser, verify the backend is up:

```bash
curl http://127.0.0.1:8000/
```

Expected response:

```json
{"status":"ok","service":"smart-building-api"}
```

## Demo Login

- Email: `admin@smartbms.ai`
- Password: `admin123`

## Core APIs

- `POST /auth/signup`
- `POST /auth/login`
- `GET /auth/me`
- `POST /upload-data`
- `GET /energy-analysis`
- `GET /maintenance-prediction`
- `GET /alerts`
- `GET /dashboard-summary`

Note: all non-auth APIs require JWT Bearer token.

## Kubernetes + AWS Deployment

This repository now includes:

- Production container images:
	- `Dockerfile.backend`
	- `Dockerfile.frontend`
- Kubernetes manifests for app + monitoring:
	- `k8s/aws/`
- AWS EKS + ECR deployment guide:
	- `docs/aws-eks-deployment.md`

Quick start:

```bash
kubectl apply -k k8s/aws
kubectl get pods -n bms
kubectl get svc -n bms
```

For full AWS setup (ECR image push + EKS cluster creation), follow:

- `docs/aws-eks-deployment.md`
