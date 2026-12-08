# NEXUS BMS — Full Presentation Script
## Speaker Notes — Slide by Slide

> Read this naturally. Don't memorise word for word — understand the idea, then say it in your own words.
> Estimated total time: 18–22 minutes

---

---

## SLIDE 1 — Title Slide

**What to say:**

"Good morning / Good afternoon everyone.

My name is [Your Name], and today I'm going to present our project — **NEXUS BMS**, which stands for **Smart Building Management System**.

This is a full-stack web application we built using **React on the frontend**, **FastAPI on the backend**, and we have used several **DevOps practices** like Docker, GitHub Actions CI/CD, and environment-based configuration management throughout the project.

The presentation is divided into 5 parts — we'll walk through the entire project, all its modules, and then I'll cover the **DevOps theory** as a separate section, followed by how we **applied each DevOps concept** specifically in this project.

So let's get started."

---

---

## SLIDE 2 — Agenda

**What to say:**

"Here's what we'll cover today.

**Part 1** — We'll start with the introduction and problem statement — why we built this.

**Part 2** — Then we'll do a full walkthrough of the BMS project — every module, what it does, and how it was built. This is the main bulk of the presentation.

**Part 3** — After that, I have a dedicated DevOps theory section — because this is a DevOps subject — so I'll explain all the core concepts: what DevOps is, the 8-stage lifecycle, Git, Docker, CI/CD, Infrastructure as Code, and Monitoring.

**Part 4** — Then I'll connect the theory back to the project — showing exactly how we implemented Docker, CI/CD, and config management in NEXUS BMS.

**Part 5** — And finally, conclusion, future scope, and summary.

Let's go to Part 1."

---

---

## SLIDE 3 — Part 1 Divider

**What to say:**

"Part 1 — Introduction. Why did we build this project, and what were our goals?"

*(Just say this briefly and move to the next slide)*

---

---

## SLIDE 4 — Problem Statement & Goals

**What to say:**

"So the problem we're solving — modern commercial buildings are extremely inefficient.

Studies show that buildings consume around **40% of global energy**, and a big reason for that is poor monitoring. Traditional Building Management Systems — the software that controls HVAC, lighting, security — they are **monolithic applications**. That means they are old-style, hard to update, hard to deploy, and they don't give you a real-time visual understanding of what's happening inside the building.

There's no live dashboard. No 3D visualisation. Emergency responses are slow. And the different systems — security, HR, energy — they don't talk to each other.

**Our goals** were to solve exactly these problems.

We wanted to build a real-time, full-stack BMS with **live dashboards** for all building systems. We wanted a **3D holographic digital twin** — basically a live 3D model of the building that shows you HVAC airflow, power load, security cameras, all in real time.

We integrated an **AI assistant** that takes natural language commands — you type 'show me HVAC' and it switches to the HVAC overlay.

We built **emergency simulation engines** — fire spread simulation, cyber attack simulation.

And throughout all of this, we applied **DevOps practices** — Docker, CI/CD, environment configuration — to make sure the application is deployable, scalable, and production-ready.

So that's the motivation. Let's now look at the actual project."

---

---

## SLIDE 5 — Part 2 Divider

**What to say:**

"Part 2 — the BMS Project itself. I'll walk you through every module."

---

---

## SLIDE 6 — System Architecture & Technology

**What to say:**

"Before going into each module, let me show you the overall system architecture.

The application has three layers.

At the top — the **browser layer**. This is our frontend, built with **React 19** and **Vite 8** as the build tool. We use **Tailwind CSS** for styling, **Framer Motion** for animations, and **Three.js with React Three Fiber** for the 3D digital twin.

In the middle — our **backend**, built with **FastAPI** in Python. FastAPI automatically generates a Swagger documentation page at `/docs`, so anyone can test the API without needing extra tools. The backend handles authentication, energy analytics, and building data.

At the bottom — the **database**. We use **SQLAlchemy ORM**, which means our code doesn't care which database is behind it. In development, we use **SQLite** — simple, no setup needed. In production, we switch to **PostgreSQL** just by changing one environment variable called `DATABASE_URL`. That's a DevOps principle we'll come back to.

The frontend communicates with the backend using **REST API calls**, and every request carries a **JWT token** in the Authorization header for security.

Now let me walk you through each module."

---

---

## SLIDE 7 — Dashboard

**What to say:**

"The first page a user sees after logging in is the **Dashboard**.

Think of this as your **command overview** — a single screen that tells you the health of the entire building at a glance.

It has six main sections.

The **Energy KPI card** shows live kWh consumption, broken down by floor, with a trend arrow showing whether consumption is up or down compared to yesterday.

The **Occupancy card** shows how many people are currently in the building across all floors, using sensor data.

The **Active Alerts card** shows counts of critical, warning, and informational alerts — color coded in red, amber, and cyan.

The **System Health card** gives you a green/amber/red status for each major subsystem — HVAC, electrical, network, fire safety.

There's also a **Floor Usage Heatmap** — a bar chart that shows which floors are most occupied — and a **Recent Events Feed** that scrolls live log entries of everything happening in the building.

So this is your starting point — the overview."

---

---

## SLIDE 8 — Digital Twin — 3D Model

**What to say:**

"The most technically impressive part of this project is the **Digital Twin**.

A digital twin is a virtual replica of a physical object — in our case, the building. It's rendered entirely in **Three.js** inside the browser, using a library called **React Three Fiber** which lets us use Three.js as React components.

The building has **5 floors**, and each floor has:
- **Glass curtain walls** that are very transparent — you can see inside the floor.
- **Bright glowing slab bands** at each floor level — those horizontal cyan lines you see that make it look holographic.
- An **L-shaped wing extension** on the left side for floors 1 through 3.
- **Corner edge strips** — glowing vertical lines at each corner of the building.

On top of the main building, there's a **roof with HVAC units** and an **antenna that blinks**.

Surrounding the building, we have **city blocks** — smaller buildings around it to give context.

Now, there are **three camera modes**.

**Overview mode** — you can drag to rotate the building and scroll to zoom. This is the default.

**FPS mode** — you click on any floor, and the camera flies into that floor. Then you're inside the building in first-person view. You can use **WASD keys** to walk around, drag to look, and Shift to sprint. There's a **minimap** in the bottom corner that shows your position in real time.

**Drone mode** — the camera moves up above the building and auto-orbits at a 30-degree angle, like a surveillance drone flying above.

All of this is built in a single file called `HologramTwin.jsx`, which is around 1800 lines of code."

---

---

## SLIDE 9 — System Overlay Modes

**What to say:**

"Now, inside the 3D view, we have **6 system overlay modes**. These let you visualise different building systems on top of the holographic model.

**Overview** — the default hologram. You see the building structure, scan lines sweeping through, and data stream particles rising around the building.

**HVAC overlay** — this shows you 3 vertical duct shaft cylinders inside the building. Airflow particles travel upward through each duct. Each floor also has a temperature heatmap — blue for cool areas, red for hot areas. Floor 3 shows red because the Research Lab has a cooling failure.

**Power overlay** — an amber electrical riser runs up the right side of the building. Packets travel up the riser, and each floor has a horizontal feeder line plus a load bar that fills proportional to the power being consumed. It turns red if a floor is using too much power.

**Network overlay** — a purple backbone cable runs up the left side. Data packets travel upward. Each floor has a WiFi ring that pulses outward.

**Security overlay** — this places all 15 cameras from our security system onto the building model. Each camera has a field-of-view cone showing its coverage area, and a pulse ring — green for online cameras, red-flashing for offline ones.

**Fire Safety overlay** — each floor gets a heatmap based on fire risk level. You can see evacuation route lines pulsing green from the exits, and sprinkler heads at HVAC duct positions.

The AI assistant switches between these modes when you type natural language commands."

---

---

## SLIDE 10 — AI Command Center

**What to say:**

"The **AI Command Center** is what ties the whole digital twin together.

There's a floating orb button in the bottom right of the screen. When you click it, an AI chat panel slides in from the right side.

You can type natural language queries, and the AI will respond and switch the overlay mode accordingly.

For example — if you type 'show me HVAC', the system matches the keywords 'hvac', 'air', 'duct' — and switches to HVAC overlay mode.

If you type 'network status', it switches to Network overlay. 'Fire risk' switches to Fire Safety. 'Drone view' activates drone mode.

We have **10 intent patterns** covering all the main systems — HVAC, power, network, security, fire, floor overview, employee info, predictive maintenance, navigation, and drone.

On the left side of the page, there's a **Floor Panel** showing each floor's status. On the right, there's a **Metrics Panel** that changes based on which overlay is active — so in HVAC mode it shows temperature, in Power mode it shows kW consumption.

At the bottom there's a scrolling **event ticker**, and there's also a **Timeline Scrubber** — a slider that lets you replay the building's historical events hour by hour."

---

---

## SLIDE 11 — Energy & Maintenance

**What to say:**

"The **Energy page** is where facilities managers monitor power consumption.

It uses **Recharts** — a charting library — to render a bar chart showing energy consumption per floor. The chart is animated and has a custom tooltip styled in our holographic theme.

There's an anomaly list that flags unusual consumption — for example, Floor 3 HVAC is using 18% more power than expected, Floor 2 Lighting is 9% over baseline.

There's an **AI Energy Analysis button** that calls our FastAPI backend's analytics endpoint. And you can upload a **CSV file** with energy data, and the system will process it and show updated analysis.

The **Maintenance page** is the equipment tracking system.

Every piece of equipment in the building — HVAC units, elevators, electrical panels — has an entry with its current status, last serviced date, and next due date.

If something is overdue, it shows a predictive alert badge. Facilities staff can create work orders, assign technicians, and set priority levels. There's also a fault history timeline per equipment item, and you can export reports to CSV."

---

---

## SLIDE 12 — Security & Control Panel

**What to say:**

"The **Security page** is one of the most visually dynamic pages in the project.

We have **15 CCTV cameras** across all 5 floors, plus parking and building entrances. Each camera feed is rendered on a **Canvas element** — we draw animated blobs, noise patterns, and a scan line to simulate live video.

On top of each feed, the **AI surveillance system** randomly generates detection events — things like unauthorized access, tailgating, loitering, unattended objects, slip and fall detection. Each alert shows the camera name, zone, confidence percentage, and timestamp.

The alert fires roughly every 3.5 seconds with a 32% probability — which is realistic for an active surveillance system.

There's an alert history panel showing the last 30 events, and each camera shows whether it's online, in warning state, or offline.

The **Control Panel** is the building automation interface.

This is where operators can physically control the building — adjust HVAC setpoints per zone, control lighting levels, lock and unlock doors remotely, override elevators, broadcast PA announcements. Every action is logged with a timestamp and the user who made the change, creating a full audit trail."

---

---

## SLIDE 13 — HR & Emergency

**What to say:**

"The **HR Workforce Intelligence page** combines employee analytics with biometric simulation.

There's a searchable, filterable employee table showing all 20 employees across 5 floors. Each employee has a department colour — cyan for Engineering, purple for R&D, red for Security, amber for Operations.

The **Face ID simulation** is one of the most interesting features. When you click on an employee, a Face ID scanner opens. It's built using the **Canvas 2D API** — a scan line sweeps across a face outline, and 8 biometric feature detection dots appear one by one. After 2.8 seconds, it auto-resolves with 82% match or 18% reject probability. A confidence progress bar animates during the scan.

There's also a **floor occupancy heatmap** — another Canvas 2D animation showing which floors are most densely occupied.

The **Emergency Simulation Engine** is the most algorithmically complex part.

We model fire spread using a **cellular automaton** — a grid of 24 by 18 cells, giving 432 cells per floor. Each cell has a state — empty, burning, or burnt — and a fuel level.

Every simulation tick, burning cells spread fire to their neighbours with a probabilistic formula. The probability is 0.022 multiplied by the fuel level, multiplied by a random factor, and if that exceeds 0.018, the neighbour catches fire.

This is visualised on a Canvas element in real time, with fire gradient colours, smoke particles, and evacuee dots trying to reach the exits.

We also have a cyber threat visualisation showing network nodes and infected data packet animations, and a power failure simulation."

---

---

## SLIDE 14 — Backend API

**What to say:**

"Let me now talk about the **backend** that powers all of this.

The backend is built with **FastAPI**, which is a modern Python web framework. It's very fast, and one of its best features is that it **automatically generates API documentation** — you go to `/docs` in your browser and you see a full interactive Swagger UI where you can test every endpoint.

We have two main route groups.

**Auth routes** — `/auth/signup` for creating a new account, `/auth/login` for getting a JWT token, and `/auth/me` for getting the current user's details.

**Analytics routes** — `/analytics/energy` for floor energy data, and `/analytics/upload` for CSV file upload.

Every protected endpoint uses a FastAPI `Depends` function called `get_current_user`. This decodes the JWT token from the Authorization header, verifies it's valid, and returns the user. If the token is expired or invalid, it returns a 401 Unauthorized error, which the frontend catches and redirects to the login page.

For the database, we use **SQLAlchemy ORM**. We have three main models — User, EnergyData, and Alert. The ORM means we write Python classes, and SQLAlchemy handles the SQL. It also means we can switch from SQLite to PostgreSQL just by changing the `DATABASE_URL` — no code changes needed.

On startup, the backend auto-creates the database schema and runs a seed script to populate initial demo data."

---

---

## SLIDE 15 — Part 3 Divider — DevOps Theory

**What to say:**

"Now we move to **Part 3 — DevOps Theory**.

This is the subject-specific section. I'll go through the core DevOps concepts — what they are, why they matter, the full lifecycle, and the tools used in industry.

After this section, in Part 4, I'll show exactly how each of these was applied in our BMS project.

Let's start with the most fundamental question."

---

---

## SLIDE 16 — What is DevOps?

**What to say:**

"**What is DevOps?**

The simplest definition — DevOps is a combination of the words **Development** and **Operations**. Traditionally, in software companies, developers wrote the code, and then a completely separate operations team was responsible for deploying and running that code on servers.

The problem with this separation — developers would say 'it works on my machine', and operations would say 'we don't know why it broke in production'. There was blame-shifting, slow releases, and a lot of manual, error-prone work.

**DevOps breaks down this wall.**

It's a **culture, a philosophy, and a set of practices** that brings Dev and Ops together. The goal is: teams that build software should also be responsible for running it. 'You build it, you run it.'

The **core principles** are:

**Collaboration** — Dev and Ops share responsibility. No more silos.

**Automation** — every repetitive task — building, testing, deploying — gets automated. Humans make mistakes; automation doesn't.

**Continuous Improvement** — measure everything, learn from failures, iterate constantly. This comes from the Japanese concept of Kaizen.

**Fail Fast** — catch bugs in development and CI pipeline, not in production where they affect real users.

**Infrastructure as Code** — your servers and cloud resources are defined in code files, just like application code. Version controlled, reviewed, automated.

The **benefits** are significant — faster delivery, higher quality, better reliability, reduced risk, and importantly for businesses — teams spend less time firefighting and more time building new features."

---

---

## SLIDE 17 — DevOps Lifecycle

**What to say:**

"The DevOps lifecycle is visualised as an **infinite loop** — because it never ends. You always go back to planning after deploying.

There are **8 stages**.

**Stage 1 — PLAN**: Define what you're building. User stories, backlogs, sprint planning. Tools like Jira, GitHub Issues, Confluence.

**Stage 2 — CODE**: Developers write the application code. This is where Git comes in — version control, branching, pull requests. Tools: VS Code, Git, GitHub, GitLab.

**Stage 3 — BUILD**: Compile, bundle, package the application. For our project, this is `npm run build` for the React frontend and `docker build` for the container. Tools: npm, Vite, Maven, Docker.

**Stage 4 — TEST**: Automated testing runs against every build. Unit tests, integration tests, security scans. Tools: pytest, Jest, Selenium, SonarQube.

**Stage 5 — RELEASE**: Tag the version, create a release artifact, generate changelog. Tools: GitHub Releases, semantic-release.

**Stage 6 — DEPLOY**: Push the artifact to the target environment. In our case, push the Docker image to Docker Hub and run docker compose on the server. Tools: GitHub Actions, Jenkins, ArgoCD.

**Stage 7 — OPERATE**: Actually run the application in production. Manage infrastructure, handle scaling. Tools: Kubernetes, Docker Compose, AWS ECS.

**Stage 8 — MONITOR**: Track performance, errors, and user behaviour in production. If something goes wrong, you know within seconds. Tools: Prometheus, Grafana, Datadog, Sentry.

Then the loop continues — monitoring insights feed back into planning the next improvement.

This is the DevOps infinity loop."

---

---

## SLIDE 18 — Version Control & Git

**What to say:**

"**Version Control with Git** is the absolute foundation of DevOps.

Without Git, teams can't collaborate, can't track changes, can't roll back mistakes, and can't automate anything — because CI/CD needs a code repository to trigger from.

Let me explain the **branching strategy** we use, called **Feature Branch Workflow**.

The `main` branch is always production-ready. You **never commit directly to main**. It's a protected branch.

When you want to build a new feature — say, the drone mode for our digital twin — you create a new branch: `git checkout -b feature/digital-twin-drone`.

You make your changes there, commit them, and then open a **Pull Request** on GitHub. The CI pipeline automatically runs — it lints the code, runs tests, and builds the project. If everything passes, a reviewer approves the PR, and it gets merged into main.

When you're ready to release, you tag the commit: `git tag -a v1.2.0`. That tag can trigger a deployment pipeline.

**Important Git concepts for DevOps:**

`.gitignore` — prevents sensitive files like `.env` and `node_modules` from being committed to the repository.

`git blame` and `git log` — give you a full audit trail of every change ever made, by whom, and when.

Branch protection rules — you can configure GitHub to require the CI to pass AND at least one reviewer to approve before anything can be merged. This ensures code quality is enforced automatically.

This is the foundation that everything else in DevOps is built on."

---

---

## SLIDE 19 — Docker & Containerisation

**What to say:**

"**Docker and containerisation** solve one of the oldest problems in software — 'it works on my machine but not on the server.'

Let me explain the key concepts.

**Image** — think of an image like a blueprint or a template. It contains your application code, the runtime it needs, all libraries, and environment variables. It's read-only and built from a Dockerfile. You push images to a registry to share them.

**Container** — a container is a running instance of an image. It's an isolated process with its own filesystem and network. Think of it like a lightweight virtual machine — but much faster to start and much less resource-intensive.

**Dockerfile** — this is the script that builds an image. It has instructions like FROM (base image), COPY (copy files), RUN (execute a command), EXPOSE (declare a port), CMD (default command to run).

We use **multi-stage builds** — first stage uses Node to compile the React app, second stage uses tiny Nginx to serve the compiled files. The final image has no Node.js at all — it's much smaller.

**Docker Registry** — where images are stored. Docker Hub is the public one. You push to it from CI/CD, and pull from it on your production server.

**Docker Compose** — a YAML file that defines your entire multi-container application. One command — `docker compose up` — starts the React frontend container, FastAPI backend container, and PostgreSQL database container together, with networking between them automatically configured.

**Volume** — persistent storage. Your database data is stored in a volume so it survives container restarts.

The key benefit: **dev/prod parity**. The exact same image that runs on a developer's laptop runs in production. No surprises."

---

---

## SLIDE 20 — CI/CD Pipeline

**What to say:**

"**CI/CD** stands for Continuous Integration and Continuous Delivery — and it's the engine that drives modern DevOps.

Let me explain each term.

**Continuous Integration** — every time a developer pushes code or opens a Pull Request, an automated pipeline runs. It builds the project and runs all tests. If any test fails, the developer is notified immediately and the PR cannot be merged. The goal: catch bugs within minutes of writing them, not months later in production.

**Continuous Delivery** — every build that passes CI is automatically packaged and ready to deploy. Deploying to production requires one manual click. The software is always in a deployable state.

**Continuous Deployment** — the most aggressive form. Every commit that passes all tests is automatically deployed to production with zero human intervention. This requires very high confidence in your test coverage.

Now, the **pipeline stages** — look at the flow on the slide.

It starts with a **code push** to GitHub. This triggers **GitHub Actions** automatically. First it runs the **linter** — checks code style. Then **unit tests** — our pytest suite for backend, and build check for frontend. Then it **builds the Docker image**. Then it **pushes** the image to Docker Hub. Finally it **deploys** to the production server via SSH and runs docker compose. And then **monitoring** checks that the deployment succeeded.

The critical point — if any stage fails, the pipeline stops. Nothing is deployed. The developer sees the failure in the GitHub Actions tab and has to fix it. This is what we call an **automated quality gate**.

In our project, this means no broken code ever reaches production."

---

---

## SLIDE 21 — Infrastructure as Code & Config Management

**What to say:**

"**Infrastructure as Code** — or IaC — is the practice of managing your servers and cloud resources through code files instead of clicking through a web console.

Imagine you need to set up a server, install Nginx, configure firewall rules, set up a database — traditionally you'd SSH in and do all of this manually. The problem: it's not repeatable, it's not version-controlled, and if the server dies, you have to remember everything you did.

With IaC, you write a file that declares what you want, and the tool creates it.

**Terraform** — you write `.tf` files describing your cloud resources: a VM here, a database there, a load balancer — and Terraform creates all of it on AWS, GCP, or Azure.

**Ansible** — automates server configuration using YAML playbooks. Install packages, copy config files, restart services — all automated and repeatable.

**Kubernetes YAML** — declares the desired state of your containerised application. You say 'I want 3 replicas of my backend container', and Kubernetes makes it happen.

**Configuration Management** is about how your application gets its settings.

The **12-Factor App** principle says: put config in environment variables, not in code.

In our project, `DATABASE_URL` is an environment variable. Set it to `sqlite:///./bms.db` locally — SQLite is used. Set it to a PostgreSQL URL in production — PostgreSQL is used. Same code, different behaviour.

`SECRET_KEY` is the JWT signing key — never hardcoded, always from the environment.

`CORS_ORIGINS` — in development we allow all origins with `*`. In production we specify only our actual domain.

Secrets for production should go into tools like **HashiCorp Vault** or **AWS Secrets Manager** — not `.env` files on the server."

---

---

## SLIDE 22 — Monitoring & Observability

**What to say:**

"The last DevOps theory topic — **Monitoring and Observability**.

There's a saying in DevOps: 'You can't improve what you can't measure.' Once your application is in production, you need to know everything that's happening — is it fast? Are there errors? Is it going to crash?

Observability is based on **3 pillars**.

**Pillar 1 — Metrics** — numerical measurements over time. CPU usage, memory, disk, network. But also application-level metrics: how many requests per second, what percentage are errors, what's the average response time. This is called the RED method — Rate, Errors, Duration.

In production, you'd run **Prometheus** to collect these metrics and **Grafana** to visualise them on dashboards. Our FastAPI backend can expose a `/metrics` endpoint that Prometheus scrapes every 15 seconds.

**Pillar 2 — Logs** — timestamped text records of everything that happens. Every HTTP request, every error with its full stack trace, every database query, every authentication event. Logs tell you WHAT happened.

Tools: the ELK Stack — Elasticsearch to store and index logs, Logstash to collect them, Kibana to search and visualise them.

**Pillar 3 — Traces** — end-to-end request journeys. When a user logs in, you can trace the exact path: browser → FastAPI → JWT verification → database query → response. You can see which step took the most time and optimise it.

Tools: Jaeger, Zipkin, OpenTelemetry.

Together, these three pillars give you complete visibility into your running application.

In our project, we currently have FastAPI's built-in logging. The future scope includes adding Prometheus + Grafana for full production monitoring."

---

---

## SLIDE 23 — Part 4 Divider — DevOps in BMS

**What to say:**

"Part 4 — Now let me show you exactly how we applied each of those DevOps concepts to our BMS project. This is where theory meets practice."

---

---

## SLIDE 24 — Git + Docker in BMS

**What to say:**

"Let me start with **Git and Docker** in BMS.

For version control — every module of the BMS was developed on its own feature branch. The Digital Twin, the Emergency page, the HR page — each on a separate branch, reviewed through Pull Requests before merging.

For Docker — look at the three files on this slide.

The **Frontend Dockerfile** uses a multi-stage build. Stage 1 — we use the Node 20 Alpine image, install dependencies with `npm ci`, and run `npm run build`. Vite compiles the entire React app into static HTML, CSS, and JavaScript files in a `dist` folder.

Stage 2 — we switch to a tiny Nginx Alpine image. We copy just the `dist` folder from Stage 1 into the Nginx web server. The final image has no Node.js, no npm, no build tools — just a web server and static files. This makes the image much smaller and more secure.

The **Backend Dockerfile** — we use Python 3.11 slim, install requirements, copy the backend folder, set the environment variables, expose port 8000, and start Uvicorn.

The **docker-compose.yml** ties them together. Three services — frontend on port 80, backend on port 8000, and PostgreSQL with a persistent volume. The backend gets its secrets from an `env_file: .env`.

One command — `docker compose up` — starts the entire application stack. A new developer on the team can get the full project running in one command, with no manual setup."

---

---

## SLIDE 25 — CI/CD Pipeline in BMS

**What to say:**

"Now the **CI/CD pipeline** — this is our GitHub Actions YAML file.

Let me walk you through it.

The `on` block — this pipeline triggers on two events: any push to the `main` branch, and any Pull Request targeting `main`. So every code change is automatically tested.

We have three jobs.

**Job 1 — test**. It runs on Ubuntu. It checks out the code, installs Python and the backend dependencies, and runs `pytest`. Then it installs Node and runs `npm run build`. If pytest fails or the build fails — the entire pipeline stops. No deployment happens.

**Job 2 — build-push**. This only runs if `test` passed — notice `needs: test`. It builds the Docker image for the backend and pushes it to Docker Hub.

The secrets — `DOCKER_TOKEN` and `DOCKER_USER` — are stored in **GitHub Secrets**. They never appear in the code. GitHub injects them as environment variables at runtime.

**Job 3 — deploy**. SSHes into our production server and runs `docker compose pull` to get the latest image, then `docker compose up -d` to restart with the new version.

The result — from the moment a developer pushes code to the moment it's live in production — is roughly **3 to 4 minutes**, fully automated, with zero manual steps.

And if any test fails — the developer sees it in the GitHub Actions tab, fixes the issue, and pushes again. The broken code never reaches the server."

---

---

## SLIDE 26 — Part 5 Divider

**What to say:**

"Part 5 — Conclusion. Let me summarise what we achieved and where we plan to take this next."

---

---

## SLIDE 27 — Outcomes & Future Scope

**What to say:**

"Let me summarise the **DevOps outcomes** from this project.

**Dev/prod parity** — the same Docker image runs on every developer's laptop and on the production server. No environment-specific bugs.

**Automated quality gate** — our GitHub Actions CI means no broken code ever reaches the main branch. Tests must pass before any merge.

**Zero-downtime deployment** — because our services are separate Docker containers, we can update just the backend container without touching the frontend, with no downtime.

**Environment isolation** — `.env` files with different values for local, staging, and production. The code doesn't change — only the configuration does.

**API discoverability** — FastAPI's automatic Swagger documentation at `/docs` means any developer can understand and test the API without needing documentation separately written.

**Stateless JWT** — because authentication is stateless, we can run multiple backend instances behind a load balancer and any instance can serve any request.

Now, for **future scope** — where do we take this next?

**Kubernetes with Helm** — replace Docker Compose with Kubernetes for auto-scaling. If traffic spikes, K8s automatically starts more backend pods.

**Terraform** — define our cloud infrastructure as code. VPCs, databases, load balancers — all versioned in Git.

**Prometheus and Grafana** — add a real `/metrics` endpoint to FastAPI and build a monitoring dashboard.

**Real IoT integration** — replace our simulated sensor data with real MQTT messages from physical BMS hardware. Protocols like BACnet and Modbus are industry standards for building sensors.

**GitOps with ArgoCD** — automatic deployment where Kubernetes always matches whatever is in the Git repository."

---

---

## SLIDE 28 — Summary & Thank You

**What to say:**

"So to summarise everything we've covered today.

**BMS Modules** — we built 9 complete modules: Dashboard, Digital Twin with 3D hologram and FPS exploration, AI Command Center, Energy Management, Maintenance, Control Panel, Security with AI surveillance, HR Workforce Intelligence, and Emergency Simulation.

**Tech Stack** — React 19 with Vite on the frontend, FastAPI with SQLAlchemy on the backend, Three.js for the 3D digital twin.

**DevOps Applied** — Git branching workflow, Docker multi-stage builds, GitHub Actions CI/CD pipeline, and environment-based configuration.

**DevOps Concepts Covered** — the full 8-stage lifecycle from Plan to Monitor, version control, containerisation, CI/CD, Infrastructure as Code, Config Management, and Observability.

**Security** — JWT authentication, bcrypt password hashing, CORS configuration per environment, and protected routes both on the frontend and backend.

**Future scope** — Kubernetes, Terraform, Prometheus/Grafana, real IoT integration, and GitOps.

NEXUS BMS is not just a project — it's a demonstration that a modern, production-grade application can be built, tested, containerised, and deployed using DevOps principles from day one.

Thank you. I'm happy to take any questions."

---

---

## QUICK REFERENCE — If You Forget Something

| Topic | One-line answer |
|---|---|
| What is DevOps? | Culture + practices that unifies Dev and Ops to automate and accelerate software delivery |
| What is Docker? | Packages your app + all its dependencies into a portable container that runs identically everywhere |
| What is CI/CD? | Automatically builds, tests, and deploys your code every time you push |
| What is JWT? | A signed token that proves a user is authenticated — no server session needed |
| Why SQLAlchemy ORM? | Database-agnostic — switch from SQLite to PostgreSQL by changing one environment variable |
| What is IaC? | Managing servers and cloud resources through code files instead of manual steps |
| What is a digital twin? | A real-time virtual replica of a physical object — in our case, the building |
| What is a cellular automaton? | A grid where each cell has rules that determine its state based on neighbours — we use it for fire spread |
| What is Prometheus? | A tool that collects metrics from running applications at regular intervals |
| What is GitOps? | Using Git as the single source of truth for both code AND infrastructure state |

---

*Good luck with your presentation! Speak slowly, make eye contact, and explain concepts in your own words — don't just read the slides.*
