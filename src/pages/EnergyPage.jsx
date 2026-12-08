import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, TrendingDown, Upload, Zap } from "lucide-react";
import { getEnergyAnalysis, uploadData } from "../services/api";

const TOOLTIP_STYLE = {
  background: "rgba(4,12,28,0.96)",
  border: "1px solid rgba(0,245,255,0.2)",
  borderRadius: "10px",
  color: "#c0e8ff",
  fontSize: "0.8rem",
};

const anomalyList = [
  { zone: "Floor 3 — HVAC", excess: "+18%", severity: "critical" },
  { zone: "Floor 2 — Lighting", excess: "+9%", severity: "warn" },
  { zone: "B1 East — Pumps", excess: "+6%", severity: "warn" },
];

export default function EnergyPage() {
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getEnergyAnalysis();
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      await uploadData(file);
      const data = await getEnergyAnalysis();
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => analysis?.energy_per_floor ?? [], [analysis]);

  return (
    <div className="space-y-4 p-5">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span
              className="text-[9px] uppercase tracking-[0.24em]"
              style={{ color: "#f59e0b", fontFamily: "'Orbitron', sans-serif", opacity: 0.8 }}
            >
              Analytics Module
            </span>
          </div>
          <h1
            className="text-xl font-bold"
            style={{ fontFamily: "'Exo 2', sans-serif", color: "#b8e4ff" }}
          >
            Energy Optimization
          </h1>
          <p className="mt-0.5 text-xs" style={{ color: "#2e5568" }}>
            Upload CSV or run simulation to detect anomalies and optimization opportunities
          </p>
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={runSimulation}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            <Zap className="h-3.5 w-3.5" />
            {loading ? "Running..." : "Run Analysis"}
          </button>

          <label
            className="flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200"
            style={{
              border: "1px solid rgba(139,92,246,0.38)",
              background: "rgba(139,92,246,0.06)",
              color: "#c4a8f0",
              letterSpacing: "0.04em",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(139,92,246,0.6)";
              e.currentTarget.style.boxShadow = "0 0 20px rgba(139,92,246,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(139,92,246,0.38)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload CSV
            <input type="file" accept=".csv" className="hidden" onChange={onUpload} />
          </label>
        </div>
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

      {/* ── Main grid ── */}
      <div className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        {/* Bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel-soft"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "#00f5ff", boxShadow: "0 0 8px #00f5ff" }}
              />
              <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
                Energy Usage Per Floor
              </p>
            </div>
            <span className="text-[9px] uppercase tracking-[0.14em]" style={{ color: "#1e4258" }}>
              kWh
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.length ? chartData : defaultChart} barSize={32}>
                <defs>
                  <linearGradient id="energyBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f5ff" stopOpacity={0.85} />
                    <stop offset="95%" stopColor="#00f5ff" stopOpacity={0.25} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.05)" />
                <XAxis
                  dataKey="floor"
                  stroke="transparent"
                  fontSize={10}
                  tick={{ fill: "#1e4258" }}
                />
                <YAxis
                  stroke="transparent"
                  fontSize={10}
                  tick={{ fill: "#1e4258" }}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="energy_kwh" radius={[6, 6, 0, 0]} fill="url(#energyBarGrad)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Stats panel */}
        <div className="space-y-3">
          {/* Peak usage */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="panel-soft"
          >
            <p
              className="text-[9px] uppercase tracking-[0.18em]"
              style={{ color: "#1e4258" }}
            >
              Peak Usage
            </p>
            <p
              className="mt-1.5 text-2xl font-bold"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: "#00f5ff",
                textShadow: "0 0 24px rgba(0,245,255,0.45)",
              }}
            >
              {analysis?.peak_usage ?? "--"}
              <span className="ml-1 text-sm font-normal" style={{ color: "#1e4258" }}>
                kWh
              </span>
            </p>
            <div className="mt-2 progress-track">
              <div
                className="progress-fill"
                style={{ width: analysis ? "72%" : "0%" }}
              />
            </div>
          </motion.div>

          {/* Anomaly count */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18 }}
            className="panel-soft"
          >
            <p
              className="text-[9px] uppercase tracking-[0.18em]"
              style={{ color: "#1e4258" }}
            >
              Anomalies Detected
            </p>
            <p
              className="mt-1.5 text-2xl font-bold"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: "#f59e0b",
                textShadow: "0 0 24px rgba(245,158,11,0.45)",
              }}
            >
              {analysis?.anomaly_count ?? "--"}
            </p>
          </motion.div>

          {/* AI insight */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.26 }}
            className="rounded-xl p-3.5 text-sm"
            style={{
              border: "1px solid rgba(0,245,255,0.18)",
              background: "rgba(0,245,255,0.04)",
              color: "#4a8aaa",
            }}
          >
            <div className="mb-1.5 flex items-center gap-2">
              <Zap className="h-3.5 w-3.5" style={{ color: "#00f5ff" }} />
              <span
                className="text-[9px] uppercase tracking-[0.14em]"
                style={{ color: "#00f5ff" }}
              >
                Insight
              </span>
            </div>
            {analysis?.insight ?? "Floor 3 consuming 18% excess energy during peak hours"}
          </motion.div>

          {/* Recommendation */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.32 }}
            className="rounded-xl p-3.5 text-sm"
            style={{
              border: "1px solid rgba(16,185,129,0.2)",
              background: "rgba(16,185,129,0.04)",
              color: "#3a7a62",
            }}
          >
            <div className="mb-1.5 flex items-center gap-2">
              <TrendingDown className="h-3.5 w-3.5" style={{ color: "#10b981" }} />
              <span
                className="text-[9px] uppercase tracking-[0.14em]"
                style={{ color: "#10b981" }}
              >
                Recommendation
              </span>
            </div>
            {analysis?.recommendation ?? "Reduce AC load by 12% to save INR 25k/month"}
          </motion.div>
        </div>
      </div>

      {/* ── Anomaly list ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38 }}
        className="panel-soft"
      >
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" style={{ color: "#f59e0b" }} />
          <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
            Anomaly Feed
          </p>
          <span
            className="ml-auto text-[9px] uppercase tracking-[0.14em]"
            style={{ color: "#1e4258" }}
          >
            Live detection
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {anomalyList.map((a) => (
            <div
              key={a.zone}
              className="flex items-center justify-between rounded-xl p-3"
              style={{
                border:
                  a.severity === "critical"
                    ? "1px solid rgba(239,68,68,0.28)"
                    : "1px solid rgba(245,158,11,0.22)",
                background:
                  a.severity === "critical"
                    ? "rgba(239,68,68,0.04)"
                    : "rgba(245,158,11,0.03)",
              }}
            >
              <div>
                <p className="text-xs font-medium" style={{ color: "#8ecce8" }}>
                  {a.zone}
                </p>
                <p
                  className="mt-0.5 text-[10px]"
                  style={{ color: a.severity === "critical" ? "#1e4258" : "#1e4258" }}
                >
                  Excess consumption
                </p>
              </div>
              <span
                className={a.severity === "critical" ? "badge-critical" : "badge-warn"}
              >
                {a.excess}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

const defaultChart = [
  { floor: "F1", energy_kwh: 42 },
  { floor: "F2", energy_kwh: 58 },
  { floor: "F3", energy_kwh: 74 },
  { floor: "F4", energy_kwh: 51 },
  { floor: "F5", energy_kwh: 39 },
];
