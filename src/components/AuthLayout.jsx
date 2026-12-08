import { motion } from "framer-motion";

const features = [
  {
    title: "3D Digital Twin",
    desc: "Interactive floor-by-floor anomaly view",
    color: "#00f5ff",
    border: "rgba(0,245,255,0.22)",
    bg: "rgba(0,245,255,0.04)",
  },
  {
    title: "Energy AI",
    desc: "Detect excess usage & suggest savings",
    color: "#10b981",
    border: "rgba(16,185,129,0.22)",
    bg: "rgba(16,185,129,0.04)",
  },
  {
    title: "Predictive ML",
    desc: "Failure detection before it happens",
    color: "#8b5cf6",
    border: "rgba(139,92,246,0.22)",
    bg: "rgba(139,92,246,0.04)",
  },
  {
    title: "Smart Control",
    desc: "Automated building actuation",
    color: "#f59e0b",
    border: "rgba(245,158,11,0.22)",
    bg: "rgba(245,158,11,0.04)",
  },
];

export default function AuthLayout({ title, subtitle, children, sideTitle, sideText }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden">
      {/* ── Animated background ── */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 900px 500px at 18% 8%, rgba(0,245,255,0.07), transparent 65%), " +
            "radial-gradient(ellipse 700px 600px at 82% 85%, rgba(139,92,246,0.09), transparent 68%), " +
            "linear-gradient(168deg, #020817 0%, #040c1e 100%)",
        }}
      />

      {/* Grid lines */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), " +
            "linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Horizon glow line */}
      <div
        className="pointer-events-none absolute left-0 right-0"
        style={{
          top: "50%",
          height: "1px",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(0,245,255,0.12) 25%, rgba(0,245,255,0.22) 50%, rgba(0,245,255,0.12) 75%, transparent 100%)",
        }}
      />

      {/* ── Content ── */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-5 md:grid-cols-[1.25fr_1fr]">

        {/* Left — branding */}
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="panel auth-hero flex flex-col justify-between p-8"
        >
          <div>
            {/* Eyebrow */}
            <div className="mb-5 flex items-center gap-3">
              <div
                className="h-px flex-1"
                style={{ background: "linear-gradient(90deg, #00f5ff, transparent)" }}
              />
              <p
                className="text-[10px] uppercase tracking-[0.28em]"
                style={{ color: "#00f5ff", fontFamily: "'Orbitron', sans-serif" }}
              >
                NEXUS AI Platform
              </p>
            </div>

            <h1
              className="text-3xl font-bold leading-tight"
              style={{
                fontFamily: "'Exo 2', sans-serif",
                color: "#c8ecff",
                letterSpacing: "0.02em",
              }}
            >
              {sideTitle}
            </h1>

            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "#2e5568", maxWidth: "380px" }}
            >
              {sideText}
            </p>

            {/* Feature cards */}
            <div className="mt-7 grid grid-cols-2 gap-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl p-3 transition-all duration-200"
                  style={{ border: `1px solid ${f.border}`, background: f.bg }}
                >
                  <div className="mb-0.5 flex items-center gap-2">
                    <div
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: f.color, boxShadow: `0 0 6px ${f.color}` }}
                    />
                    <p className="text-sm font-semibold" style={{ color: f.color }}>
                      {f.title}
                    </p>
                  </div>
                  <p className="text-xs" style={{ color: "#1e4258" }}>
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer meta */}
          <div
            className="mt-8 flex items-center gap-5 border-t pt-4 text-[9px] uppercase tracking-[0.16em]"
            style={{ borderColor: "rgba(0,245,255,0.1)", color: "#1e3a52" }}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: "#10b981", boxShadow: "0 0 6px #10b981" }}
              />
              AI Online
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: "#00f5ff", boxShadow: "0 0 6px #00f5ff" }}
              />
              Secure Channel
            </span>
            <span className="ml-auto" style={{ color: "#0e2a3a" }}>
              v2.0.0
            </span>
          </div>
        </motion.section>

        {/* Right — form */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
          className="panel p-8"
        >
          {/* Top accent bar */}
          <div
            className="mb-6 h-0.5 w-10"
            style={{ background: "linear-gradient(90deg, #00f5ff, transparent)" }}
          />

          <h2
            className="text-xl font-bold"
            style={{
              fontFamily: "'Exo 2', sans-serif",
              color: "#c0e8ff",
              letterSpacing: "0.04em",
            }}
          >
            {title}
          </h2>
          <p className="mt-1 text-sm" style={{ color: "#2e5568" }}>
            {subtitle}
          </p>

          <div className="mt-7">{children}</div>
        </motion.section>
      </div>
    </div>
  );
}
