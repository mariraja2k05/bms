import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AlertTriangle, Activity, Wrench, Cpu, Thermometer } from "lucide-react";
import { getMaintenancePrediction } from "../services/api";

const equipment = [
  {
    name: "Elevator A",
    icon: Activity,
    vibration: 1.22,
    temperature: 63,
    status: "warning",
    health: 62,
    risk: "Bearing wear detected",
  },
  {
    name: "HVAC System",
    icon: Thermometer,
    vibration: 0.82,
    temperature: 56,
    status: "normal",
    health: 88,
    risk: "Operating normally",
  },
  {
    name: "Water Pumps",
    icon: Cpu,
    vibration: 1.47,
    temperature: 66,
    status: "critical",
    health: 34,
    risk: "Imminent failure risk",
  },
  {
    name: "Generator",
    icon: Wrench,
    vibration: 0.65,
    temperature: 48,
    status: "normal",
    health: 91,
    risk: "Scheduled maintenance due",
  },
];

function statusStyle(status) {
  if (status === "critical")
    return {
      badge: "badge-critical",
      border: "rgba(239,68,68,0.3)",
      bg: "rgba(239,68,68,0.04)",
      barClass: "progress-fill-critical",
      color: "#ef4444",
    };
  if (status === "warning")
    return {
      badge: "badge-warn",
      border: "rgba(245,158,11,0.25)",
      bg: "rgba(245,158,11,0.03)",
      barClass: "progress-fill-warn",
      color: "#f59e0b",
    };
  return {
    badge: "badge-ok",
    border: "rgba(16,185,129,0.2)",
    bg: "rgba(16,185,129,0.03)",
    barClass: "progress-fill",
    color: "#10b981",
  };
}

export default function MaintenancePage() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMaintenancePrediction()
      .then(setResult)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-4 p-5">
      {/* ── Header ── */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <span
            className="text-[9px] uppercase tracking-[0.24em]"
            style={{ color: "#ef4444", fontFamily: "'Orbitron', sans-serif", opacity: 0.8 }}
          >
            Predictive Systems
          </span>
        </div>
        <h1
          className="text-xl font-bold"
          style={{ fontFamily: "'Exo 2', sans-serif", color: "#b8e4ff" }}
        >
          Predictive Maintenance
        </h1>
        <p className="mt-0.5 text-xs" style={{ color: "#2e5568" }}>
          Anomaly detection · Failure risk estimation · Equipment telemetry
        </p>
      </div>

      {error && (
        <div
          className="rounded-xl px-4 py-2.5 text-sm"
          style={{
            border: "1px solid rgba(239,68,68,0.3)",
            background: "rgba(239,68,68,0.06)",
            color: "#fca5a5",
          }}
        >
          {error}
        </div>
      )}

      {/* ── Top risk cards ── */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Health score */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel-soft"
        >
          <p
            className="text-[9px] uppercase tracking-[0.18em]"
            style={{ color: "#1e4258" }}
          >
            Predicted Health Score
          </p>
          <p
            className="mt-2 text-3xl font-bold"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              color: "#f59e0b",
              textShadow: "0 0 28px rgba(245,158,11,0.45)",
            }}
          >
            {result?.predicted_health_score ?? "--"}
          </p>
          <div className="mt-2 progress-track">
            <div
              className="progress-fill-warn"
              style={{
                height: "100%",
                borderRadius: "999px",
                background: "linear-gradient(90deg, #d97706, #fbbf24)",
                boxShadow: "0 0 10px rgba(245,158,11,0.45)",
                width: result ? `${result.predicted_health_score}%` : "0%",
                transition: "width 900ms ease",
              }}
            />
          </div>
        </motion.div>

        {/* Anomaly count */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          className="panel-soft"
        >
          <p
            className="text-[9px] uppercase tracking-[0.18em]"
            style={{ color: "#1e4258" }}
          >
            Anomalies Detected
          </p>
          <p
            className="mt-2 text-3xl font-bold"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              color: "#ef4444",
              textShadow: "0 0 28px rgba(239,68,68,0.45)",
            }}
          >
            {result?.anomaly_count ?? "--"}
          </p>
          <p className="mt-2 text-[10px]" style={{ color: "#1e4258" }}>
            Across all monitored systems
          </p>
        </motion.div>

        {/* Risk message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="rounded-xl p-4"
          style={{
            border: "1px solid rgba(239,68,68,0.25)",
            background: "rgba(239,68,68,0.04)",
          }}
        >
          <div className="mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" style={{ color: "#ef4444" }} />
            <p
              className="text-[9px] uppercase tracking-[0.14em]"
              style={{ color: "#ef4444" }}
            >
              Risk Alert
            </p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "#6a4a4a" }}>
            {result?.risk_message ?? "Elevator failure risk estimated within 7 days"}
          </p>
        </motion.div>
      </div>

      {/* ── Equipment telemetry ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="panel-soft"
      >
        <div className="mb-4 flex items-center gap-2">
          <Wrench className="h-4 w-4" style={{ color: "#00f5ff" }} />
          <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
            Equipment Telemetry
          </p>
          <span
            className="ml-auto text-[9px] uppercase tracking-[0.14em]"
            style={{ color: "#1e4258" }}
          >
            Live snapshot
          </span>
        </div>

        <div className="space-y-3">
          {equipment.map((eq, i) => {
            const style = statusStyle(eq.status);
            const Icon = eq.icon;
            return (
              <motion.div
                key={eq.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.24 + i * 0.08 }}
                className="rounded-xl p-4"
                style={{ border: `1px solid ${style.border}`, background: style.bg }}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left info */}
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        border: `1px solid ${style.color}30`,
                        background: `${style.color}10`,
                      }}
                    >
                      <Icon className="h-4 w-4" style={{ color: style.color }} />
                    </div>
                    <div>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "#a0c8e0" }}
                      >
                        {eq.name}
                      </p>
                      <p className="mt-0.5 text-[10px]" style={{ color: "#1e4258" }}>
                        {eq.risk}
                      </p>
                    </div>
                  </div>

                  {/* Badge */}
                  <span className={style.badge}>{eq.status}</span>
                </div>

                {/* Telemetry + health bar */}
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between text-[10px]">
                    <span style={{ color: "#1e4258" }}>
                      Vibration:{" "}
                      <span style={{ color: "#6ab4cc" }}>{eq.vibration} g</span>
                      {"  "}· Temp:{" "}
                      <span style={{ color: "#6ab4cc" }}>{eq.temperature} °C</span>
                    </span>
                    <span style={{ color: style.color, fontFamily: "'Orbitron', sans-serif" }}>
                      {eq.health}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={style.barClass}
                      style={{ width: `${eq.health}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Maintenance schedule hint ── */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-xl px-5 py-3"
        style={{
          border: "1px solid rgba(0,245,255,0.1)",
          background: "rgba(0,245,255,0.025)",
        }}
      >
        <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: "#2e5568" }}>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "#10b981", boxShadow: "0 0 6px #10b981" }}
            />
            Next scheduled inspection: Elevator A — 2026-05-14
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "#f59e0b", boxShadow: "0 0 6px #f59e0b" }}
            />
            Water Pump overhaul recommended within 72h
          </span>
        </div>
      </motion.div>
    </div>
  );
}
