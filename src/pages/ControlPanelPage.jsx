import { motion } from "framer-motion";
import { useState } from "react";
import {
  Activity,
  Flame,
  Lightbulb,
  ThermometerSun,
  Wind,
  Zap,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

const ZONES = ["Zone A — West Wing", "Zone B — East Wing", "Zone C — Core", "Zone D — Lab N"];

const controls = [
  { key: "lighting", label: "Lighting System", icon: Lightbulb, color: "#f59e0b", desc: "Adaptive LED control" },
  { key: "ac", label: "HVAC / AC", icon: Wind, color: "#00f5ff", desc: "Climate management" },
  { key: "elevator", label: "Elevator Control", icon: Activity, color: "#8b5cf6", desc: "Smart dispatch active" },
  { key: "fire", label: "Fire Suppression", icon: Flame, color: "#ef4444", desc: "Sprinkler standby" },
  { key: "generator", label: "Backup Generator", icon: Zap, color: "#10b981", desc: "UPS synchronized" },
];

function Toggle({ on, onToggle, color }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="toggle-track"
      style={
        on
          ? {
              borderColor: `${color}55`,
              background: `${color}12`,
              boxShadow: `0 0 16px ${color}20`,
            }
          : {}
      }
    >
      <div
        className="toggle-knob"
        style={
          on
            ? {
                left: "23px",
                background: color,
                boxShadow: `0 0 10px ${color}80`,
              }
            : {}
        }
      />
    </button>
  );
}

export default function ControlPanelPage() {
  const [states, setStates] = useState({
    lighting: true,
    ac: true,
    elevator: false,
    fire: false,
    generator: false,
  });
  const [temp, setTemp] = useState(22);
  const [zone, setZone] = useState(0);

  const toggle = (key) => setStates((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-4 p-5">
      {/* ── Header ── */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <span
            className="text-[9px] uppercase tracking-[0.24em]"
            style={{ color: "#10b981", fontFamily: "'Orbitron', sans-serif", opacity: 0.8 }}
          >
            Actuation Module
          </span>
        </div>
        <h1
          className="text-xl font-bold"
          style={{ fontFamily: "'Exo 2', sans-serif", color: "#b8e4ff" }}
        >
          Control Panel
        </h1>
        <p className="mt-0.5 text-xs" style={{ color: "#2e5568" }}>
          Building actuation controls · Zone management · Environmental setpoints
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* ── Left: system toggles ── */}
        <div className="space-y-3">
          <p
            className="text-[9px] uppercase tracking-[0.2em]"
            style={{ color: "#1e4258" }}
          >
            System Switches
          </p>

          {controls.map((ctrl, i) => {
            const Icon = ctrl.icon;
            const on = states[ctrl.key];
            return (
              <motion.div
                key={ctrl.key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-center justify-between rounded-xl p-4 transition-all duration-200"
                style={{
                  border: on
                    ? `1px solid ${ctrl.color}30`
                    : "1px solid rgba(0,245,255,0.08)",
                  background: on ? `${ctrl.color}06` : "rgba(0,0,0,0.2)",
                  boxShadow: on ? `0 0 20px ${ctrl.color}08` : "none",
                }}
              >
                {/* Icon + label */}
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      border: `1px solid ${ctrl.color}${on ? "35" : "18"}`,
                      background: `${ctrl.color}${on ? "14" : "08"}`,
                    }}
                  >
                    <Icon
                      className="h-4 w-4"
                      style={{ color: on ? ctrl.color : "#2e5568" }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: on ? "#a0c8e0" : "#3d6278" }}
                    >
                      {ctrl.label}
                    </p>
                    <p className="text-[10px]" style={{ color: "#1e4258" }}>
                      {ctrl.desc}
                    </p>
                  </div>
                </div>

                {/* Status + toggle */}
                <div className="flex items-center gap-3">
                  <span
                    className="text-[9px] font-bold uppercase tracking-[0.14em]"
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      color: on ? ctrl.color : "#1e3a52",
                    }}
                  >
                    {on ? "ON" : "OFF"}
                  </span>
                  <Toggle on={on} onToggle={() => toggle(ctrl.key)} color={ctrl.color} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Right: setpoints + zone ── */}
        <div className="space-y-3">
          {/* Temperature setpoint */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="panel-soft"
          >
            <div className="mb-3 flex items-center gap-2">
              <ThermometerSun className="h-4 w-4" style={{ color: "#f59e0b" }} />
              <p className="text-sm font-semibold" style={{ color: "#8ecce8" }}>
                Temperature Setpoint
              </p>
            </div>

            <div className="flex items-center justify-center gap-5 py-2">
              <button
                type="button"
                onClick={() => setTemp((v) => Math.max(16, v - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150"
                style={{
                  border: "1px solid rgba(0,245,255,0.2)",
                  background: "rgba(0,245,255,0.06)",
                  color: "#4a8aaa",
                }}
              >
                <ChevronDown className="h-5 w-5" />
              </button>

              <div className="text-center">
                <p
                  className="text-4xl font-bold"
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    color: "#00f5ff",
                    textShadow: "0 0 28px rgba(0,245,255,0.45)",
                  }}
                >
                  {temp}
                  <span className="text-xl">°C</span>
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.16em]" style={{ color: "#1e4258" }}>
                  Target
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTemp((v) => Math.min(30, v + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150"
                style={{
                  border: "1px solid rgba(0,245,255,0.2)",
                  background: "rgba(0,245,255,0.06)",
                  color: "#4a8aaa",
                }}
              >
                <ChevronUp className="h-5 w-5" />
              </button>
            </div>

            {/* Range visual */}
            <div className="mt-2 flex items-center justify-between text-[9px]" style={{ color: "#1e3a52" }}>
              <span>16°C</span>
              <div className="relative mx-3 flex-1 progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${((temp - 16) / 14) * 100}%` }}
                />
              </div>
              <span>30°C</span>
            </div>
          </motion.div>

          {/* Zone selector */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="panel-soft"
          >
            <p className="mb-2 text-sm font-semibold" style={{ color: "#8ecce8" }}>
              Active Zone
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ZONES.map((z, i) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZone(i)}
                  className="rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all duration-200"
                  style={
                    zone === i
                      ? {
                          border: "1px solid rgba(0,245,255,0.42)",
                          background: "rgba(0,245,255,0.1)",
                          color: "#7ee8ff",
                          boxShadow: "0 0 16px rgba(0,245,255,0.1)",
                        }
                      : {
                          border: "1px solid rgba(0,245,255,0.08)",
                          background: "rgba(0,0,0,0.2)",
                          color: "#2e5568",
                        }
                  }
                >
                  {z}
                </button>
              ))}
            </div>
          </motion.div>

          {/* System summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26 }}
            className="rounded-xl p-4"
            style={{
              border: "1px solid rgba(0,245,255,0.1)",
              background: "rgba(0,245,255,0.025)",
            }}
          >
            <p
              className="mb-2 text-[9px] uppercase tracking-[0.18em]"
              style={{ color: "#1e4258" }}
            >
              Active Systems
            </p>
            <div className="flex flex-wrap gap-1.5">
              {controls.map((ctrl) =>
                states[ctrl.key] ? (
                  <span
                    key={ctrl.key}
                    className="rounded-lg px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      border: `1px solid ${ctrl.color}28`,
                      background: `${ctrl.color}0a`,
                      color: ctrl.color,
                    }}
                  >
                    {ctrl.label}
                  </span>
                ) : null
              )}
              {!Object.values(states).some(Boolean) && (
                <span style={{ color: "#1e3a52", fontSize: "0.75rem" }}>
                  No systems active
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
