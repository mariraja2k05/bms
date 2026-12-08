import { motion } from "framer-motion";
import {
  Activity,
  Building2,
  Cpu,
  LogOut,
  Settings2,
  ShieldAlert,
  Wifi,
  Shield,
  Brain,
  Zap,
  Users,
  Siren,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken } from "../services/auth";

const navItems = [
  { label: "Dashboard",    path: "/dashboard",  icon: Activity,   accent: "#00f5ff" },
  { label: "Digital Twin", path: "/digital-twin",icon: Building2,  accent: "#8b5cf6" },
  { label: "Energy",       path: "/energy",      icon: Zap,        accent: "#f59e0b" },
  { label: "Maintenance",  path: "/maintenance", icon: ShieldAlert, accent: "#ef4444" },
  { label: "Control",      path: "/control",     icon: Settings2,  accent: "#10b981" },
  { label: "Security",     path: "/security",    icon: Shield,     accent: "#ff2255" },
  { label: "Workforce",    path: "/hr",          icon: Users,      accent: "#22ff88" },
  { label: "Emergency",    path: "/emergency",   icon: Siren,      accent: "#ff6600" },
];

const sysStatus = [
  { label: "Network", sublabel: "SYNCED", icon: Wifi, color: "#10b981" },
  { label: "AI Engine", sublabel: "ONLINE", icon: Brain, color: "#00f5ff" },
  { label: "Security", sublabel: "ACTIVE", icon: Shield, color: "#8b5cf6" },
];

export default function AppShell() {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = time.toLocaleTimeString("en-US", { hour12: false });
  const dateStr = time.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
  });

  const onLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen">
      <div
        className="mx-auto grid min-h-screen max-w-[1640px] gap-3 p-3"
        style={{ gridTemplateColumns: "260px 1fr" }}
      >
        {/* ── Sidebar ── */}
        <aside
          className="sidebar flex flex-col lg:sticky lg:top-3"
          style={{ height: "calc(100vh - 1.5rem)" }}
        >
          {/* Brand */}
          <div className="relative px-5 py-4 pb-3">
            <div className="flex items-center gap-3">
              {/* Logo orb */}
              <div className="relative flex-shrink-0">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,245,255,0.18), rgba(139,92,246,0.18))",
                    border: "1px solid rgba(0,245,255,0.42)",
                    boxShadow: "0 0 20px rgba(0,245,255,0.18)",
                  }}
                >
                  <Cpu className="h-4.5 w-4.5" style={{ color: "#00f5ff" }} />
                </div>
                {/* Animated outer ring */}
                <div
                  className="pointer-events-none absolute -inset-1 rounded-xl border"
                  style={{
                    borderColor: "rgba(0,245,255,0.22)",
                    animation: "spin-slow 8s linear infinite",
                  }}
                />
              </div>

              <div>
                <p
                  className="text-[9px] uppercase tracking-[0.28em]"
                  style={{ color: "#00f5ff", opacity: 0.7 }}
                >
                  NEXUS BMS
                </p>
                <p
                  className="text-sm font-bold leading-tight"
                  style={{
                    fontFamily: "'Exo 2', sans-serif",
                    color: "#c0e8ff",
                    letterSpacing: "0.04em",
                  }}
                >
                  Smart Building OS
                </p>
              </div>

              {/* Live badge top-right */}
              <div className="ml-auto">
                <span className="badge-live">LIVE</span>
              </div>
            </div>

            {/* Separator */}
            <div
              className="absolute bottom-0 left-5 right-5 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(0,245,255,0.35), transparent)",
              }}
            />
          </div>

          {/* System status */}
          <div className="px-5 py-3">
            <p
              className="mb-2 text-[9px] uppercase tracking-[0.22em]"
              style={{ color: "#1e4258" }}
            >
              System Status
            </p>
            <div className="space-y-2">
              {sysStatus.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-1.5"
                    style={{
                      border: `1px solid ${s.color}18`,
                      background: `${s.color}06`,
                    }}
                  >
                    <span className="status-dot status-ok" />
                    <Icon className="h-3 w-3" style={{ color: s.color, opacity: 0.7 }} />
                    <span className="text-xs" style={{ color: "#3d6278" }}>
                      {s.label}
                    </span>
                    <span
                      className="ml-auto text-[9px] font-bold tracking-[0.12em]"
                      style={{ color: s.color }}
                    >
                      {s.sublabel}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-3 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(0,245,255,0.18), transparent)",
              }}
            />
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
            <p
              className="mb-2 px-2 text-[9px] uppercase tracking-[0.22em]"
              style={{ color: "#1e4258" }}
            >
              Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-link-cyber${isActive ? " active" : ""}`
                  }
                  style={({ isActive }) =>
                    isActive
                      ? { "--tw-border": item.accent }
                      : {}
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Live clock */}
          <div className="px-5 py-3 text-center">
            <div
              className="mb-3 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(0,245,255,0.18), transparent)",
              }}
            />
            <p
              className="text-xl font-bold tracking-widest"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                color: "#00f5ff",
                textShadow: "0 0 20px rgba(0,245,255,0.55)",
              }}
            >
              {timeStr}
            </p>
            <p
              className="mt-0.5 text-[10px] uppercase tracking-[0.18em]"
              style={{ color: "#1e4258" }}
            >
              {dateStr}
            </p>
          </div>

          {/* Logout */}
          <div className="px-3 pb-3">
            <div
              className="mb-3 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(239,68,68,0.18), transparent)",
              }}
            />
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-sm font-medium transition-all duration-200"
              style={{
                border: "1px solid rgba(239,68,68,0.18)",
                background: "rgba(239,68,68,0.04)",
                color: "#5a3838",
                letterSpacing: "0.05em",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.42)";
                e.currentTarget.style.color = "#fca5a5";
                e.currentTarget.style.background = "rgba(239,68,68,0.08)";
                e.currentTarget.style.boxShadow = "0 0 16px rgba(239,68,68,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.18)";
                e.currentTarget.style.color = "#5a3838";
                e.currentTarget.style.background = "rgba(239,68,68,0.04)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </button>
          </div>
        </aside>

        {/* ── Main content ── */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38 }}
          className="panel overflow-hidden"
          style={{ minHeight: "calc(100vh - 1.5rem)" }}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
