const modules = [
  {
    title: "Data Input Module",
    text: "Ingest CSV/API feeds, equipment logs, and manual operator inputs.",
  },
  {
    title: "AI Analytics Engine",
    text: "Detect anomalies, identify inefficiencies, and generate optimization guidance.",
  },
  {
    title: "Digital Twin Module",
    text: "Interactive visual building model with issue overlays and floor navigation.",
  },
  {
    title: "Dashboard Module",
    text: "Insight cards, alert streams, and trend charts for fast operational decisions.",
  },
  {
    title: "Maintenance Module",
    text: "Track equipment health and estimate time-to-failure using predictive logic.",
  },
  {
    title: "Control Module",
    text: "Advanced controls for HVAC and lighting with audit-safe operator actions.",
  },
];

function ModulesPage() {
  return (
    <section className="page page-modules">
      <header className="page-header">
        <p className="eyebrow">Architecture + Product Scope</p>
        <h2>Platform Modules</h2>
        <p>Each module is separated for MVP delivery and future enterprise scaling.</p>
      </header>

      <div className="architecture-flow">
        <div>User App</div>
        <span>-&gt;</span>
        <div>React Frontend</div>
        <span>-&gt;</span>
        <div>FastAPI Backend</div>
        <span>-&gt;</span>
        <div>PostgreSQL + ML Engine</div>
      </div>

      <div className="module-grid">
        {modules.map((module) => (
          <article key={module.title} className="glass-card module-card">
            <h3>{module.title}</h3>
            <p>{module.text}</p>
          </article>
        ))}
      </div>

      <div className="roadmap-row">
        <article className="glass-card">
          <h4>Phase 1</h4>
          <p>MVP: dashboard, upload, basic analytics.</p>
        </article>
        <article className="glass-card">
          <h4>Phase 2</h4>
          <p>AI anomaly logic and recommendations.</p>
        </article>
        <article className="glass-card">
          <h4>Phase 3</h4>
          <p>2D and 3D digital twin interactions.</p>
        </article>
        <article className="glass-card">
          <h4>Phase 4-5</h4>
          <p>Predictive maintenance and full controls.</p>
        </article>
      </div>
    </section>
  );
}

export default ModulesPage;
