# PROJECT SYNOPSIS

**Project Title:** NEXUS BMS — AI-Powered Smart Building Management System
**Subject:** DevOps
**Technology Stack:** React 19 · FastAPI · Docker · GitHub Actions · SQLite/PostgreSQL · Three.js

---

## 1. Abstract

NEXUS BMS is a full-stack, cloud-ready Smart Building Management System built using modern DevOps principles. The system integrates a React 19 frontend featuring a real-time 3D holographic digital twin, an AI command assistant, and live IoT-simulated sensor dashboards, with a FastAPI (Python) backend serving a secured RESTful API. The project demonstrates end-to-end DevOps practices including containerisation with Docker, CI/CD pipeline automation, environment-based configuration management, and API-first microservice design — making it deployable from a developer laptop to a production cloud environment without manual intervention.

---

## 2. Problem Statement

Modern commercial buildings consume 40% of global energy and require real-time monitoring of HVAC, electrical, security, fire safety, and workforce systems. Traditional Building Management Systems are monolithic, difficult to deploy, and lack developer-friendly APIs. There is a need for a system that is:

- **Observable** — real-time dashboards with live data
- **Scalable** — containerised services that can be independently deployed
- **Automated** — CI/CD pipelines that test and ship code without human error
- **Secure** — JWT-authenticated endpoints with role-based access

---

## 3. Objectives

1. Implement a working full-stack application following DevOps principles from day one.
2. Containerise both the frontend and backend using Docker and Docker Compose.
3. Define a CI/CD pipeline (GitHub Actions) that runs automated tests and builds container images on every push.
4. Demonstrate environment-based configuration for local, staging, and production targets.
5. Visualise building systems via a real-time 3D digital twin rendered in the browser using Three.js / React Three Fiber.
6. Build an AI assistant interface that interprets natural-language queries and switches data overlay modes.

---

## 4. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Developer Workstation                  │
│  git push ──► GitHub ──► GitHub Actions (CI/CD)        │
│                             │                           │
│              ┌──────────────┴──────────────┐           │
│              │  Build & Test Pipeline       │           │
│              │  • npm run build (Vite)      │           │
│              │  • pytest (FastAPI)          │           │
│              │  • Docker image build        │           │
│              └──────────────┬──────────────┘           │
│                             │ Docker Hub / Registry    │
└─────────────────────────────┼───────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────┐
│                Production / Staging Server               │
│  docker compose up                                       │
│  ┌────────────────┐   ┌─────────────────────────────┐  │
│  │  Nginx + React │   │  FastAPI (Uvicorn)           │  │
│  │  Port 80/443   │──►│  Port 8000                  │  │
│  │  Static SPA    │   │  JWT Auth · REST API        │  │
│  └────────────────┘   └──────────────┬──────────────┘  │
│                                      │                  │
│                           ┌──────────▼──────────┐      │
│                           │  PostgreSQL / SQLite │      │
│                           │  SQLAlchemy ORM      │      │
│                           └─────────────────────┘      │
└──────────────────────────────────────────────────────────┘
```

---

## 5. DevOps Components

### 5.1 Source Control — Git
- Feature-branch workflow with `main` as the production branch.
- Commits follow conventional format for changelog generation.

### 5.2 Containerisation — Docker
- **Frontend**: Multi-stage Docker build — Node 20 Alpine for build, Nginx Alpine for serving the compiled SPA.
- **Backend**: Python 3.11 slim image running Uvicorn.
- **docker-compose.yml**: Orchestrates both services + a PostgreSQL service with volume mounts for data persistence.

### 5.3 CI/CD Pipeline — GitHub Actions
```
Trigger: push to main / pull_request
Jobs:
  lint-and-test:
    - Checkout code
    - Install Python deps + run pytest
    - Install Node deps + run ESLint
  build-and-push:
    - Build Docker images (frontend + backend)
    - Push to Docker Hub registry
  deploy (optional):
    - SSH into server, pull latest images, docker compose up -d
```

### 5.4 Configuration Management
- All secrets (DB URL, JWT secret key, CORS origins) are injected via environment variables — never hardcoded.
- `.env.example` documents required variables.
- `DATABASE_URL` switches automatically between SQLite (local) and PostgreSQL (production).

### 5.5 Database & Migrations
- SQLAlchemy ORM with `Base.metadata.create_all()` for schema creation.
- Seed script (`seed.py`) populates initial data on first startup.
- Ready for Alembic migration workflow in production.

### 5.6 Security
- Password hashing: **bcrypt** via `passlib`.
- API authentication: **JWT** (HS256) with expiry, stored in `localStorage` as `sb_token`.
- CORS middleware configurable per environment.
- Protected React routes via `ProtectedRoute` component.

---

## 6. Application Features (Functional)

| Module | Description |
|---|---|
| Dashboard | Live KPI cards — energy, occupancy, alerts, system health |
| Digital Twin | Real-time 3D holographic building model; WASD first-person exploration; drone surveillance mode |
| AI Command Center | Natural language query engine with 10 intent patterns; switches overlay modes (HVAC/Power/Network/Security/Fire) |
| Energy | Floor-wise consumption charts, trend analysis, anomaly indicators |
| Maintenance | Equipment status, fault tracking, predictive alerts |
| Control Panel | HVAC setpoints, lighting, access control toggles |
| Security | Camera feeds simulation, threat level overlay, access logs |
| Workforce (HR) | Employee analytics, Face ID simulation, occupancy heatmap |
| Emergency | Cellular-automaton fire spread simulation, evacuation routing, cyber threat network |
| Timeline Replay | Historical event scrubber — replay building state at any past hour |

---

## 7. Technology Stack

| Layer | Technology | DevOps Role |
|---|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4 | Built as static SPA; served via Nginx container |
| 3D Engine | Three.js, @react-three/fiber, @react-three/drei | Client-side only; no server dependency |
| Animations | Framer Motion | Client-side |
| Backend | FastAPI (Python 3.11) | Containerised API service |
| ORM | SQLAlchemy 2.0 | DB-agnostic; SQLite ↔ PostgreSQL via env var |
| Auth | python-jose, passlib[bcrypt] | Stateless JWT — scales horizontally |
| Server | Uvicorn (ASGI) | Production-ready ASGI server |
| Containerisation | Docker, Docker Compose | Dev/prod parity |
| CI/CD | GitHub Actions | Automated test + build + deploy |
| Database | SQLite (dev) / PostgreSQL (prod) | Swapped via `DATABASE_URL` |

---

## 8. DevOps Benefits Demonstrated

1. **Dev/Prod Parity**: The same Docker image runs locally and in production. No "works on my machine" bugs.
2. **Automated Quality Gates**: CI fails the build if tests fail — no broken code reaches main.
3. **Zero-Downtime Deployment**: `docker compose up -d --no-deps --build backend` updates only the changed service.
4. **Environment Isolation**: `.env` files keep secrets out of source control; different configs for different stages.
5. **Observability**: FastAPI auto-generates `/docs` (Swagger UI) and `/redoc` for API inspection.
6. **Horizontal Scalability**: Stateless JWT + PostgreSQL backend can run multiple replicas behind a load balancer.

---

## 9. Future Scope

- **Kubernetes (K8s)**: Migrate Docker Compose to Helm charts for auto-scaling on cloud (EKS / GKE).
- **Terraform**: Infrastructure-as-Code for cloud resource provisioning.
- **Prometheus + Grafana**: Real metrics ingestion from the FastAPI `/metrics` endpoint.
- **Real IoT Integration**: Replace simulated data with MQTT messages from physical BMS sensors.
- **GitOps**: ArgoCD or Flux to sync Kubernetes state from the Git repo automatically.

---

## 10. Conclusion

NEXUS BMS demonstrates that a modern, feature-rich application can be built and shipped using DevOps practices from the very first commit. By containerising both services, defining a CI/CD pipeline, externalising configuration, and using a migration-ready ORM, the project achieves repeatable, reliable, and automated delivery — the core promise of DevOps.

---

*Submitted for: DevOps Subject Assessment*
*Date: May 2026*
