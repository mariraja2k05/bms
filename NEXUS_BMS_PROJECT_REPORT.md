# NEXUS BMS — Project Report

**AI-Powered Smart Building Management System**  
**Report Date:** 5 December 2026  
**Repository Name:** `bms`  
**Primary Application Name:** NEXUS BMS / HoloTwin Smart Building OS

---

## Document Control

| Item | Details |
|---|---|
| Project title | NEXUS BMS — AI-Powered Smart Building Management System |
| Report type | Full technical project report |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Three.js, React Three Fiber |
| Backend | Python, FastAPI, SQLAlchemy, Uvicorn |
| Database | SQLite for local use; PostgreSQL for containerized/production use |
| AI/ML | Scikit-learn, Pandas, NumPy, Isolation Forest, Linear Regression |
| Deployment | Docker, Docker Compose, Kubernetes, Amazon EKS/ECR |
| Monitoring | Prometheus and Grafana |
| Authentication | JWT bearer tokens |

---

## 1. Executive Summary

NEXUS BMS is a full-stack smart building management platform that combines real-time operational dashboards, a 3D holographic digital twin, building analytics, predictive maintenance, authentication, monitoring, containerization, and cloud deployment support.

The platform uses a React-based browser interface and a FastAPI REST API. The backend stores building, energy, equipment, alert, and user data in SQLite locally or PostgreSQL in production. Scikit-learn models provide energy anomaly detection, maintenance health prediction, and reference model reporting. Docker Compose supports a complete local stack, while Kubernetes manifests provide a deployment path for Amazon EKS.

The project demonstrates DevOps principles including environment configuration, repeatable container builds, service orchestration, centralized monitoring, API documentation, database portability, and infrastructure manifests.

---

## 2. Project Objectives

1. Provide a centralized interface for monitoring building operations.
2. Visualize building systems through an interactive 3D digital twin.
3. Analyze floor-level energy consumption and identify unusual usage.
4. Predict equipment health and estimate maintenance risk.
5. Support secure login and protected application routes.
6. Expose backend analytics as documented REST APIs.
7. Provide database flexibility between SQLite and PostgreSQL.
8. Support local container deployment and Kubernetes/AWS deployment.
9. Collect backend metrics using Prometheus and visualize them in Grafana.
10. Demonstrate a reproducible AI/ML suite using public and synthetic datasets.

---

## 3. Problem Statement

Commercial and public buildings contain multiple interdependent systems: HVAC, power, elevators, pumps, lighting, access control, security cameras, fire safety, and occupancy management. Traditional systems are often isolated, difficult to monitor, monolithic, and slow to update.

The project addresses the need for:

- A unified visual interface.
- Centralized and real-time dashboards.
- Easier interpretation of sensor and usage data.
- Early detection of energy and equipment anomalies.
- Protected access to operational information.
- Repeatable deployment across development and production environments.
- Observable application behavior.

---

## 4. Scope

### 4.1 In Scope

- User signup and login.
- JWT-protected REST API operations.
- Dashboard summary and alerts.
- Energy consumption analysis.
- Maintenance and equipment risk analysis.
- CSV energy data upload.
- 3D digital-twin visualization.
- Security, workforce, control, and emergency interfaces.
- Prometheus metrics and Grafana dashboards.
- Docker, Docker Compose, and Kubernetes configuration.
- Machine-learning training, model export, and result artifacts.

### 4.2 Demonstration and Prototype Areas

Some front-end modules use simulated or preconfigured data because the project does not directly connect to physical IoT sensors. Examples include:

- Camera feeds and security events.
- Fire-spread and evacuation simulations.
- Workforce and occupancy visualizations.
- Drone and first-person digital-twin movement.
- Real-time synthesized energy and health values.

### 4.3 Not Implemented as a Production System

- Real IoT/MQTT sensor ingestion.
- Hardware command integration for building devices.
- Industrial-grade role-based authorization.
- Live camera streaming infrastructure.
- Automated alert delivery by SMS or email.
- Production secrets management and certificate provisioning.
- Automated Alembic database migrations.
- Verified CI/CD pipeline configuration in the repository.

---

## 5. System Architecture

### 5.1 Logical Architecture

```text
Browser / React SPA
        |
        | HTTPS / REST / JWT
        v
FastAPI Backend
        |
        +--> SQLAlchemy ORM
        |       |
        |       +--> SQLite (local)
        |       +--> PostgreSQL (Docker/EKS)
        |
        +--> Scikit-learn Analytics
        +--> Prometheus Metrics Endpoint

Docker / Docker Compose / Kubernetes
        |
        +--> Backend Container
        +--> Frontend + Nginx Container
        +--> PostgreSQL
        +--> Prometheus
        +--> Grafana
```

### 5.2 Component Layers

| Layer | Responsibility |
|---|---|
| Presentation | React pages, 3D visualization, charts, navigation, responsive UI |
| API | Authentication, data upload, analytics, dashboard summaries, alert retrieval |
| Service | Password security, JWT generation, ML calculations, live value synthesis |
| Persistence | SQLAlchemy models and database sessions |
| ML Suite | Training, evaluation, model serialization, reusable predictions |
| Infrastructure | Docker images, Compose stack, Kubernetes manifests, monitoring |

---

## 6. Technology Stack

### 6.1 Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based application interface |
| Vite 8 | Development server and production bundling |
| React Router 7 | Protected routes and navigation |
| Tailwind CSS 4 | Styling and responsive layout |
| Framer Motion | UI animations and transitions |
| Recharts | Charts and KPI visualizations |
| Three.js | 3D rendering engine |
| React Three Fiber | React integration for Three.js |
| Drei | Three.js helpers and controls |
| Lucide React | Interface icons |

### 6.2 Backend

| Technology | Purpose |
|---|---|
| FastAPI | REST API framework |
| Uvicorn | ASGI application server |
| SQLAlchemy 2 | Database ORM |
| SQLite | Default local database |
| PostgreSQL | Container and production database |
| python-jose | JWT creation and validation |
| passlib PBKDF2-SHA256 | Password hashing |
| Pandas / NumPy | Data processing |
| Scikit-learn | ML models and anomaly detection |
| Prometheus FastAPI Instrumentator | Backend metrics |

### 6.3 Infrastructure

- Docker
- Docker Compose
- PostgreSQL 16 Alpine
- Prometheus
- Grafana
- Nginx
- Kubernetes
- Amazon ECR
- Amazon EKS

---

## 7. Functional Requirements and Modules

## 7.1 Authentication

The system provides signup, login, and current-user lookup.

- Signup validates that an email does not already exist.
- Passwords are hashed using passlib with PBKDF2-SHA256.
- JWT access tokens are created with a configurable lifetime.
- Protected API routes require a bearer token.
- The frontend stores the token as `sb_token` in local storage.
- `ProtectedRoute` prevents access to private pages without authentication.

### 7.2 Dashboard

The dashboard summarizes:

- 24-hour energy usage.
- Active alert count.
- Estimated electricity cost in INR.
- Live synthesized energy values.
- Live system health.
- AI recommendation text.
- Recent energy trend.

### 7.3 Digital Twin

The digital-twin module presents a 3D building model and supports:

- Overview camera mode.
- First-person WASD navigation.
- Drone/surveillance view.
- Floor selection.
- HVAC overlay.
- Power overlay.
- Network overlay.
- Security overlay.
- Fire-safety overlay.
- An AI command center for switching views through keyword intent.

### 7.4 Energy Module

The energy API accepts uploaded CSV files containing at least:

- `floor`
- `energy_kwh`

The backend imports the records into the energy table and calculates:

- Energy usage by floor.
- Peak usage.
- Anomaly count.
- Highest-consuming floor.
- Excess usage percentage.
- AC load reduction recommendation.

An Isolation Forest model is used for energy anomaly detection.

### 7.5 Maintenance Module

The maintenance service uses equipment vibration, temperature, and health score values.

- Linear regression predicts an equipment health score.
- Isolation Forest identifies abnormal sensor readings.
- Risk time is displayed as 7 days for low health or 21 days for healthy equipment.

### 7.6 Alerts

The alert endpoint returns the latest 12 alerts ordered by creation time. Seed data includes energy and maintenance alerts.

### 7.7 Control Panel

The front-end control module provides interfaces for building-system operations and demonstration controls such as HVAC setpoints, lighting, access, and network status.

### 7.8 Security Module

The security interface presents a simulated security operations view, including cameras, access logs, threat overlays, and safety status.

### 7.9 Workforce/HR Module

The HR/workforce module demonstrates employee and occupancy analytics, such as floor distribution and workforce status.

### 7.10 Emergency Module

The emergency module provides demonstration views for:

- Fire-risk and fire-spread behavior.
- Evacuation routing.
- Cyber-threat network visualization.
- Emergency response information.

---

## 8. Backend API Design

## 8.1 Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/signup` | Create a user and return a JWT |
| POST | `/auth/login` | Authenticate credentials and return a JWT |
| GET | `/auth/me` | Return the current authenticated user |

### 8.2 Analytics APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/upload-data` | Upload floor energy CSV data |
| GET | `/energy-analysis` | Analyze energy usage and anomalies |
| GET | `/maintenance-prediction` | Predict equipment health and anomalies |
| GET | `/alerts` | Return recent system alerts |
| GET | `/dashboard-summary` | Return dashboard metrics and trends |
| GET | `/model-status` | Return reference ML model status |

All analytics endpoints require JWT authentication except where stated by the API configuration.

### 8.3 Utility APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API health/status response |
| GET | `/docs` | Swagger UI |
| GET | `/redoc` | ReDoc documentation |
| GET | `/metrics` | Prometheus metrics |

---

## 9. Database Design

### 9.1 Database Strategy

The application uses SQLAlchemy and a `DATABASE_URL` environment variable.

- Default: `sqlite:///./smart_building.db`
- Docker: PostgreSQL connection through the `postgres` service
- Production: configurable PostgreSQL connection string

### 9.2 Main Entities

| Entity | Purpose |
|---|---|
| User | Login identity and ownership |
| Building | Building metadata and location |
| EnergyData | Floor-level energy records |
| EquipmentData | Equipment sensor readings and health scores |
| Alert | Operational notifications |

### 9.3 Initialization

At startup:

1. Database tables are created from SQLAlchemy metadata.
2. The database is seeded if no user exists.
3. An administrator account is created.
4. Demo building data, equipment readings, and alerts are created.

### 9.4 Demo Credentials

- Email: `admin@smartbms.ai`
- Password: `admin123`

These credentials are intended only for local demonstration.

---

## 10. AI and Machine-Learning Suite

### 10.1 ML Deliverables

The project includes:

- `HoloTwin_AI_ML_Suite.ipynb`
- `train_ml_suite.py`
- `src_ml/reusable_ml.py`
- `requirements-ml.txt`
- Serialized `.joblib` models
- Model metadata and result summaries
- Synthetic maintenance data

### 10.2 Modeling Scope

| Model | Task | Algorithm/Method |
|---|---|---|
| Energy prediction | Heating/cooling demand | Regression |
| Comfort prediction | Cooling behavior | Regression |
| Occupancy | Occupied or vacant state | Classification |
| Maintenance | Equipment failure risk | Classification/prototype |
| Anomaly detection | Abnormal building conditions | Isolation Forest |
| Short-horizon forecasting | Near-term energy use | Time-series/regression method |

### 10.3 Datasets

- ENB2012 energy dataset from the UCI Machine Learning Repository.
- UCI occupancy dataset.
- A locally generated synthetic maintenance dataset.

The maintenance dataset is explicitly synthetic and must not be interpreted as production-grade evidence.

### 10.4 Evaluated Results Recorded in Metadata

| Model | Recorded Metric |
|---|---|
| Energy | MAE 0.560; RMSE 0.772; R² 0.9943 |
| Comfort | MAE 1.233; RMSE 1.845; R² 0.9634 |
| Occupancy | Accuracy 96.44%; Precision 91.26%; Recall 98.24%; F1 94.62% |
| Maintenance (synthetic) | Recorded accuracy 100%; precision, recall, and F1 0.0 due to no positive failure samples in a split |
| Anomaly detection | Isolation Forest configuration included in model artifacts |

These values should be reported with dataset provenance and caveats. The maintenance metric is not sufficient evidence of real-world failure prediction performance.

### 10.5 Reusable Predictions

The reusable module is intended to load serialized models and expose predictions for the application or downstream services. It provides a migration path from notebook experimentation to service integration.

---

## 11. Frontend and User Experience

### 11.1 Navigation Structure

- Login
- Signup
- Dashboard
- Digital Twin
- Energy
- Maintenance
- Control
- Security
- Workforce
- Emergency

### 11.2 User-Interface Characteristics

- Dark futuristic/building-operations visual theme.
- Live system status indicators.
- Persistent navigation sidebar.
- Real-time clock.
- KPI cards and trend charts.
- Interactive 3D environment.
- Overlay controls.
- Protected route behavior.
- Responsive Vite build.

---

## 12. DevOps Implementation

### 12.1 Containerization

The project contains separate backend and frontend Dockerfiles.

**Backend image:**

- Base: `python:3.11-slim`
- Installs backend requirements.
- Copies application files.
- Runs Uvicorn on port 8000.

**Frontend image:**

- Build stage: `node:22-alpine`
- Uses Vite to build static assets.
- Production stage: `nginx:1.27-alpine`
- Serves static files and proxies `/api` requests.

### 12.2 Docker Compose

Docker Compose orchestrates:

- PostgreSQL.
- FastAPI backend.
- React frontend.
- Prometheus.
- Grafana.

Persisted volumes exist for PostgreSQL, Prometheus, and Grafana data.

### 12.3 Environment Configuration

Key environment variables include:

- `DATABASE_URL`
- `JWT_SECRET`
- `ACCESS_TOKEN_MINUTES`
- `CORS_ORIGINS`
- `VITE_API_URL`

### 12.4 Monitoring

Prometheus scrapes the backend `/metrics` endpoint. Grafana is provisioned with a Prometheus datasource and can display application metrics such as HTTP traffic and latency.

### 12.5 Kubernetes and AWS

The `k8s/aws` directory contains manifests for:

- Namespace.
- PostgreSQL.
- Backend.
- Frontend.
- Prometheus.
- Grafana.
- Kustomization.
- Example secrets.

The AWS guide describes ECR image publishing and Amazon EKS deployment.

### 12.6 CI/CD Status

The repository does not currently contain a confirmed `.github/workflows` CI/CD pipeline. Docker and Kubernetes build/deployment procedures are documented, but automated build, test, and deployment workflows should be added before the project is described as fully production-CI/CD-ready.

---

## 13. Security Considerations

### 13.1 Implemented

- JWT authentication.
- Bearer-token protected analytics endpoints.
- Password hashing.
- CORS middleware configuration.
- Configurable JWT secret.
- Configurable database URL.
- Local data and credentials separated from frontend source where environment variables are used.

### 13.2 Required Before Production

- Replace the default JWT secret.
- Replace demo database credentials.
- Do not use wildcard CORS origins with credentials.
- Add HTTPS/TLS certificates.
- Move secrets to Kubernetes Secrets or AWS Secrets Manager.
- Replace local storage token handling with a secure, documented cookie policy if required.
- Add token revocation and refresh-token support.
- Add role-based authorization.
- Add rate limiting and brute-force protection.
- Add input limits and file-size validation.
- Add vulnerability scanning and dependency auditing.
- Avoid exposing unrestricted Swagger endpoints externally if unnecessary.

---

## 14. Testing Strategy

### 14.1 Existing Tests

The repository includes backend test files for:

- Reference ML model creation.
- Maintenance reference prediction.
- Public dataset download and energy model behavior.
- Maintenance risk probability behavior.

### 14.2 Test Quality and Current Risks

One test module imports ML functions that are not currently present in `backend/services/ai_engine.py`. This may cause collection or execution failure until those functions are implemented or the tests are corrected.

Recommended testing additions:

- API authentication tests.
- Invalid login tests.
- JWT expiry tests.
- CSV upload validation tests.
- Database migration tests.
- Energy and maintenance response tests.
- Frontend route tests.
- Digital-twin rendering smoke tests.
- Docker Compose startup tests.
- Kubernetes manifest validation.
- End-to-end browser login and navigation tests.

---

## 15. Deployment Guide

### 15.1 Local Docker Deployment

```bash
cd "/Users/marirajasankar/bms "
docker compose up -d
```

Access:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`

### 15.2 Backend Development

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

### 15.3 Frontend Development

```bash
npm install
npm run dev
```

### 15.4 ML Suite

```bash
source .venv/bin/activate
jupyter nbconvert --to notebook --execute HoloTwin_AI_ML_Suite.ipynb --inplace
```

### 15.5 Kubernetes/AWS

```bash
kubectl apply -k k8s/aws
kubectl get pods -n bms
kubectl get svc -n bms
```

Kubernetes deployment values and secret placeholders should be reviewed before use.

---

## 16. Observability

### 16.1 Available Metrics

The backend uses Prometheus FastAPI Instrumentator to expose request metrics from `/metrics`, including HTTP request activity and status information.

### 16.2 Monitoring Components

- Prometheus stores backend metrics.
- Grafana provides visualization.
- Docker volumes persist monitoring data.
- Kubernetes manifests include monitoring services.

### 16.3 Future Monitoring Improvements

- Add building sensor time-series metrics.
- Add application-specific counters and gauges.
- Add alert rules for API failures.
- Add dashboards for energy and equipment conditions.
- Add distributed tracing.
- Add centralized application logging.

---

## 17. Advantages and Benefits

1. Unified interface for building operations.
2. Clear visualization of data through an interactive digital twin.
3. Separation of frontend, backend, database, and ML components.
4. Local SQLite operation for simple demonstrations.
5. PostgreSQL support for containerized environments.
6. JWT-based stateless authentication.
7. Automated database table creation and demo seeding.
8. Docker support for repeatable deployment.
9. Kubernetes manifests for cloud scaling.
10. Prometheus and Grafana integration.
11. Public and synthetic ML artifacts for experimentation.
12. API-first design and Swagger documentation.

---

## 18. Limitations

- Most live operational data is simulated or seeded.
- The system has limited integration with real building sensors.
- 3D module and operational controls are primarily visual prototypes.
- Synthetic maintenance results cannot support real safety or failure claims.
- No verified GitHub Actions workflow is included.
- Database creation uses `create_all` rather than a complete migration system.
- Secrets and demo credentials are not production-safe.
- There is no production-grade role hierarchy.
- Frontend API error handling can be expanded.
- Automated test coverage is incomplete.
- The AWS deployment guide is not itself proof that resources are currently deployed.

---

## 19. Future Enhancements

### 19.1 Short Term

- Repair and expand unit/integration tests.
- Add a verified GitHub Actions CI pipeline.
- Implement MQTT or OPC UA IoT integration.
- Add real-time WebSocket or Server-Sent Events updates.
- Improve role-based access control.
- Add production-grade environment examples.

### 19.2 Medium Term

- Introduce Alembic migrations.
- Connect real public or licensed building datasets.
- Train models with production sensor telemetry.
- Add model versioning and drift monitoring.
- Integrate cloud secrets and certificate management.
- Add Redis caching for frequently requested summaries.

### 19.3 Long Term

- Deploy on Kubernetes with autoscaling.
- Implement complete digital twin synchronization with IoT devices.
- Add demand forecasting and optimization scheduling.
- Integrate fire alarms and emergency devices with safe failover procedures.
- Add predictive controls for HVAC, lighting, and equipment.
- Implement end-to-end audit logs.
- Add multi-building and multi-tenant support.
- Use Argo CD or another GitOps operator for declarative deployment.

---

## 20. Risk Analysis

| Risk | Impact | Mitigation |
|---|---|---|
| Physical sensor failure or network loss | Stale building data | Health checks, timeout handling, cached last-known values |
| Incorrect ML prediction | Poor operational decision | Human approval, confidence levels, retraining, monitoring |
| Synthetic maintenance data | Unsupported real-world claims | Clearly label demo data and collect real failure labels |
| Default credentials | Unauthorized access | Change credentials, enforce secret management |
| Database loss | Loss of building records | Automated backups and persistent volumes |
| Container resource exhaustion | Service interruption | Kubernetes requests/limits and autoscaling |
| API overload | Poor response time | Rate limits, caching, replicas |
| Web security vulnerability | Account compromise | HTTPS, secure cookies, CSRF/XSS controls, dependency scanning |

---

## 21. Conclusion

NEXUS BMS demonstrates a complete conceptual and technical framework for an AI-enabled smart building platform. The project combines a modern React interface, FastAPI services, SQLAlchemy persistence, JWT authentication, machine-learning analytics, Docker-based deployment, monitoring, Kubernetes manifests, and a detailed 3D digital-twin experience.

Its strongest implementation areas are frontend modularity, REST API separation, local container deployment, database abstraction, monitoring setup, and ML artifact organization. Before production adoption, the project should prioritize real IoT integration, verified automated testing and CI, stronger security, database migrations, tested cloud deployment, and production-grade ML datasets.

With these additions, the platform can evolve from a functional academic/demonstration prototype into a scalable building operations system.

---

## 22. Project Structure Summary

```text
bms/
├── src/                         React frontend source
│   ├── components/              Shared UI and 3D components
│   ├── pages/                   Module pages
│   ├── services/                API and authentication helpers
│   └── data/                    Frontend demo data
├── backend/                     FastAPI backend
│   ├── models/                  SQLAlchemy entities
│   ├── routes/                  Auth and analytics APIs
│   ├── schemas/                 Pydantic request/response models
│   ├── services/                Security, seed, and ML logic
│   └── tests/                   Backend tests
├── src_ml/                      Reusable ML utilities
├── artifacts/                   Datasets, models, metadata, results
├── k8s/aws/                     Kubernetes and EKS manifests
├── monitoring/                  Prometheus and Grafana configuration
├── nginx/                       Frontend Nginx configuration
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── HoloTwin_AI_ML_Suite.ipynb
├── README.md
├── README_ML.md
└── synopsis.md
```

---

## 23. Presentation and Report Appendix

### 23.1 Suggested Report Sections

1. Title and certificate pages.
2. Abstract.
3. Introduction and problem statement.
4. Project objectives.
5. Requirements and constraints.
6. System architecture.
7. Module descriptions.
8. AI/ML methodology.
9. Database design.
10. Security design.
11. DevOps implementation.
12. Screenshots and demonstrations.
13. Testing and results.
14. Deployment evidence.
15. Limitations and future scope.
16. Conclusion.

### 23.2 Screenshot Placeholders

Add project screenshots beneath these headings when creating the final formatted report:

- Login page.
- Dashboard overview.
- 3D digital twin.
- HVAC overlay.
- Power or network overlay.
- Energy page.
- Maintenance page.
- Security page.
- Emergency page.
- Swagger API documentation.
- Prometheus target/metrics page.
- Grafana dashboard.
- Docker Compose running containers.
- Kubernetes pod and service status.

### 23.3 Suggested Final Statement

> NEXUS BMS is a full-stack, AI-assisted building management prototype that demonstrates modular application design, secure API access, data visualization, 3D digital-twin interfaces, machine-learning experimentation, containerization, monitoring, and cloud-ready deployment practices.
