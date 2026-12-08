import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  IndianRupee,
  Lightbulb,
  Server,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getAlerts, getDashboardSummary } from "../services/api";

const TOOLTIP_STYLE = {
  background: "rgba(4,12,28,0.96)",
  border: "1px solid rgba(0,245,255,0.2)",
  borderRadius: "10px",
  color: "#c0e8ff",
  fontSize: "0.8rem",
};

const kpiDefs = (summary, live) => [
  {
    label: "Total Energy",
    value: `${summary?.total_energy_usage ?? "--"} kWh`,
    sub: "↑ 3.2% from yesterday",
    icon: Zap,
    color: "#00f5ff",
    shadow: "rgba(0,245,255,0.18)",
  },
  {
    label: "Active Alerts",
    value: summary?.active_alerts ?? "--",
    sub: "2 critical · 1 warning",
    icon: AlertTriangle,
    color: "#f59e0b",
    shadow: "rgba(245,158,11,0.18)",
  },
  {
    label: "Est. Cost",
    value: `₹${summary?.cost_estimation_inr ?? "--"}`,
    sub: "This billing cycle",
    icon: IndianRupee,
    color: "#10b981",
    shadow: "rgba(16,185,129,0.18)",
  },
  {
    label: "System Uptime",
    value: "99.2%",
    sub: `Health: ${live.health}%`,
    icon: Server,
    color: "#a855f7",
    shadow: "rgba(168,85,247,0.18)",
  },
];


function KpiCard({ label, value, sub, icon: Icon, color, shadow, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.42 }}
      className="kpi-card"
      style={{ "--kpi-color": color }}
    >
      <div className="flex items-start justify-between">
        <p
          className="text-[10px] uppercase tracking-[0.18em]"
          style={{ color: "#2e5568" }}
        >
          {label}
        </p>
        <div
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{
            background: `${color}14`,
            border: `1px solid ${color}28`,
            boxShadow: `0 0 14px ${shadow}`,
          }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </div>
      </div>

      <p
        className="mt-3 text-2xl font-bold"
        style={{
          fontFamily: "'Orbitron', sans-serif",
          color: "#c8ecff",
          textShadow: `0 0 24px ${shadow}`,
          letterSpacing: "0.04em",
        }}
      >
        {value}
      </p>

      <div className="mt-2 flex items-center gap-1">
        <ArrowUpRight className="h-3 w-3" style={{ color: `${color}aa` }} />
        <p className="text-[10px]" style={{ color: "#1e4258" }}>
          {sub}
        </p>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [live, setLive] = useState({ energy: 62, health: 88 });

  useEffect(() => {
    const load = async () => {
      const [s, a] = await Promise.all([getDashboardSummary(), getAlerts()]);
      setSummary(s);
      setAlerts(a);
      setLive({ energy: s.live_energy, health: s.live_system_health });
    };

    load().catch(() => {});
    const refresh = setInterval(() => load().catch(() => {}), 12000);
    const simulate = setInterval(() => {
      setLive((prev) => ({
        energy: Number(
          Math.max(12, prev.energy + (Math.random() * 2.4 - 1.2)).toFixed(2)
        ),
        health: Number(
          Math.min(100, Math.max(0, prev.health + (Math.random() * 1.8 - 0.9))).toFixed(2)
        ),
      }));
    }, 2200);

    return () => {
      clearInterval(refresh);
      clearInterval(simulate);
    };
  }, []);

  const barData = useMemo(() => {
    if (!alerts.length) {
      return [
        { floor: "F1", alerts: 1 },
        { floor: "F2", alerts: 2 },
        { floor: "F3", alerts: 1 },
        { floor: "F4", alerts: 0 },
        { floor: "F5", alerts: 2 },
      ];
    }
    return [
      { floor: "F1", alerts: 1 },
      { floor: "F2", alerts: 2 },
      { floor: "F3", alerts: Math.min(4, alerts.length) },
      { floor: "F4", alerts: 1 },
      { floor: "F5", alerts: 2 },
    ];
  }, [alerts]);

  const kpis = kpiDefs(summary, live);

  return (
    <div className="space-y-4 p-5">
      {/* ── Page header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span
              className="text-[9px] uppercase tracking-[0.24em]"
              style={{ color: "#00f5ff", fontFamily: "'Orbitron', sans-serif", opacity: 0.7 }}
            >
              Command Center
            </span>
            <span className="badge-live">LIVE</span>
          </div>
          <h1
            className="text-xl font-bold tracking-wide"
            style={{ fontFamily: "'Exo 2', sans-serif", color: "#b8e4ff" }}
          >
            Main Dashboard
          </h1>
          <p className="mt-0.5 text-xs" style={{ color: "#2e5568" }}>
            Real-time monitoring · AI-powered insights
          </p>
        </div>

        {/* Live metrics pill */}
        <div
          className="flex items-center gap-4 rounded-xl px-4 py-2"
          style={{
            border: "1px solid rgba(0,245,255,0.12)",
            background: "rgba(0,245,255,0.04)",
          }}
        >
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.14em]" style={{ color: "#1e4258" }}>
              Live Energy
            </p>
            <p
              className="text-sm font-bold"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: "#00f5ff",
                textShadow: "0 0 16px rgba(0,245,255,0.5)",
              }}
            >
              {live.energy}
              <span className="text-[10px] font-normal ml-1" style={{ color: "#1e4258" }}>
                kWh
              </span>
            </p>
          </div>
          <div
            className="h-8 w-px"
            style={{ background: "rgba(0,245,255,0.12)" }}
          />
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.14em]" style={{ color: "#1e4258" }}>
              Health
            </p>
            <p
              className="text-sm font-bold"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: "#10b981",
                textShadow: "0 0 16px rgba(16,185,129,0.5)",
              }}
            >
              {live.health}
              <span className="text-[10px] font-normal ml-0.5" style={{ color: "#1e4258" }}>
                %
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI row ── */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k, i) => (
          <KpiCard key={k.label} index={i} {...k} />
        ))}
      </div>

      {/* ── Charts ── */}
      <div className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        {/* Energy trend */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="panel-soft"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "#00f5ff", boxShadow: "0 0 8px #00f5ff" }}
              />
              <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
                Energy Trend
              </p>
            </div>
            <span
              className="text-[9px] uppercase tracking-[0.14em]"
              style={{ color: "#1e4258" }}
            >
              Last 24h
            </span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary?.trend ?? []}>
                <defs>
                  <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f5ff" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#00f5ff" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.05)" />
                <XAxis
                  dataKey="time"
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
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#00f5ff"
                  strokeWidth={2}
                  fill="url(#energyGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Alerts by zone */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="panel-soft"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "#f59e0b", boxShadow: "0 0 8px #f59e0b" }}
              />
              <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
                Alerts by Zone
              </p>
            </div>
            <span
              className="text-[9px] uppercase tracking-[0.14em]"
              style={{ color: "#1e4258" }}
            >
              Today
            </span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={28}>
                <defs>
                  <linearGradient id="alertBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.9} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.3} />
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
                <Bar dataKey="alerts" radius={[6, 6, 0, 0]} fill="url(#alertBarGrad)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ── AI Insight + Recommendations ── */}
      <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
        {/* AI insight */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48 }}
          className="panel-soft"
        >
          <div className="mb-3 flex items-center gap-2">
            <div
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: "#00f5ff",
                boxShadow: "0 0 8px #00f5ff",
                animation: "neon-pulse 1.8s ease-in-out infinite",
              }}
            />
            <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
              AI Insight
            </p>
            <span
              className="ml-auto text-[9px] uppercase tracking-[0.14em]"
              style={{ color: "#1e4258" }}
            >
              GPT-4 Enhanced
            </span>
          </div>

          <div
            className="rounded-xl p-3.5 text-sm leading-relaxed"
            style={{
              border: "1px solid rgba(0,245,255,0.18)",
              background: "rgba(0,245,255,0.04)",
              color: "#6ab4cc",
            }}
          >
            {summary?.ai_insight ?? "Reduce AC load by 12% → Save INR 25k/month. Floor 3 shows abnormal consumption pattern during peak hours."}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { label: "Live Energy", val: `${live.energy} kWh`, color: "#00f5ff" },
              { label: "System Health", val: `${live.health}%`, color: "#10b981" },
            ].map(({ label, val, color }) => (
              <div
                key={label}
                className="rounded-xl p-2.5"
                style={{
                  border: `1px solid ${color}18`,
                  background: "rgba(0,0,0,0.25)",
                }}
              >
                <p
                  className="text-[9px] uppercase tracking-[0.14em]"
                  style={{ color: "#1e4258" }}
                >
                  {label}
                </p>
                <p
                  className="mt-1 text-base font-bold"
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    color,
                    textShadow: `0 0 16px ${color}55`,
                  }}
                >
                  {val}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.54 }}
          className="panel-soft"
        >
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4" style={{ color: "#f59e0b" }} />
            <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
              Recommendations
            </p>
          </div>

          <ul className="space-y-2">
            {[
              "Lower HVAC on Floor 2 during 2 PM – 5 PM.",
              "Shift elevator diagnostics to low-usage windows.",
              "Enable adaptive lighting after occupancy drop.",
            ].map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-xl p-2.5 text-xs"
                style={{
                  border: "1px solid rgba(0,245,255,0.07)",
                  background: "rgba(0,245,255,0.025)",
                  color: "#2e5568",
                }}
              >
                <span
                  className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: "#00f5ff", boxShadow: "0 0 6px #00f5ff" }}
                />
                {tip}
              </li>
            ))}
          </ul>

          {/* Bottom divider with accent */}
          <div
            className="mt-4 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(0,245,255,0.2), transparent)",
            }}
          />
          <p
            className="mt-2 text-center text-[9px] uppercase tracking-[0.14em]"
            style={{ color: "#1e3248" }}
          >
            Updated 2 min ago · Next refresh in 10 min
          </p>
        </motion.div>
      </div>
    </div>
  );
}
