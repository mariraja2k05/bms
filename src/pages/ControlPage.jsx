import { useState } from "react";

function ControlPage() {
  const [hvac, setHvac] = useState(22);
  const [lighting, setLighting] = useState(70);
  const [mode, setMode] = useState("auto");

  return (
    <section className="page page-control">
      <header className="page-header">
        <p className="eyebrow">Advanced Controls</p>
        <h2>Building System Control Center</h2>
        <p>Frontend prototype of operator controls with policy-safe action toggles.</p>
      </header>

      <div className="control-grid">
        <article className="glass-card control-card">
          <h3>HVAC Temperature Setpoint</h3>
          <input
            type="range"
            min="18"
            max="28"
            value={hvac}
            onChange={(e) => setHvac(Number(e.target.value))}
          />
          <p>{hvac} C</p>
        </article>

        <article className="glass-card control-card">
          <h3>Lighting Intensity</h3>
          <input
            type="range"
            min="10"
            max="100"
            value={lighting}
            onChange={(e) => setLighting(Number(e.target.value))}
          />
          <p>{lighting}%</p>
        </article>

        <article className="glass-card control-card">
          <h3>Operation Mode</h3>
          <div className="mode-buttons">
            {[
              { key: "auto", label: "AI Auto" },
              { key: "manual", label: "Manual" },
              { key: "eco", label: "Eco" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={mode === item.key ? "active" : ""}
                onClick={() => setMode(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p>Current mode: {mode}</p>
        </article>
      </div>

      <article className="glass-card control-summary">
        <h3>Action Summary</h3>
        <p>
          HVAC setpoint at <strong>{hvac} C</strong>, lighting at <strong>{lighting}%</strong>,
          operating in <strong>{mode}</strong> mode.
        </p>
      </article>
    </section>
  );
}

export default ControlPage;
