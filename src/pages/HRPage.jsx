import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState, useMemo } from "react";

// ─── Employee data ─────────────────────────────────────────────────────────────
const ALL_EMPLOYEES = [
  { id:"EMP-042", name:"Sarah Chen",      dept:"Engineering", floor:1, hours:6.7,  status:"active",   auth:"L3", in:"08:12", activity:"Code review" },
  { id:"EMP-019", name:"James Wu",        dept:"Security",    floor:1, hours:8.2,  status:"overtime", auth:"L4", in:"07:55", activity:"CCTV monitoring" },
  { id:"EMP-088", name:"Mia Rodriguez",   dept:"Operations",  floor:1, hours:4.1,  status:"active",   auth:"L2", in:"09:42", activity:"Scheduling" },
  { id:"EMP-031", name:"Chen Wei",        dept:"Engineering", floor:2, hours:7.8,  status:"active",   auth:"L3", in:"08:05", activity:"Sprint planning" },
  { id:"EMP-056", name:"Aisha Patel",     dept:"Management",  floor:2, hours:5.3,  status:"active",   auth:"L4", in:"09:10", activity:"Budget review" },
  { id:"EMP-077", name:"Tom Hassan",      dept:"Operations",  floor:2, hours:6.1,  status:"active",   auth:"L2", in:"08:30", activity:"Logistics" },
  { id:"EMP-091", name:"Liu Yang",        dept:"Engineering", floor:2, hours:7.2,  status:"active",   auth:"L3", in:"08:18", activity:"API integration" },
  { id:"EMP-007", name:"Dr. Priya Nair",  dept:"R&D",         floor:3, hours:9.1,  status:"overtime", auth:"L5", in:"07:30", activity:"Lab research" },
  { id:"EMP-014", name:"Alex Kim",        dept:"R&D",         floor:3, hours:8.8,  status:"overtime", auth:"L4", in:"07:48", activity:"Prototype testing" },
  { id:"EMP-062", name:"Sam Torres",      dept:"Engineering", floor:3, hours:7.5,  status:"active",   auth:"L3", in:"08:22", activity:"System design" },
  { id:"EMP-003", name:"Dr. Robert Nash", dept:"Management",  floor:4, hours:6.8,  status:"active",   auth:"L5", in:"08:45", activity:"Strategy meeting" },
  { id:"EMP-028", name:"Yuki Tanaka",     dept:"Management",  floor:4, hours:5.9,  status:"active",   auth:"L4", in:"09:05", activity:"HR review" },
  { id:"EMP-009", name:"Mike Okafor",     dept:"HVAC",        floor:5, hours:8.4,  status:"active",   auth:"L3", in:"07:58", activity:"System check" },
  { id:"EMP-047", name:"Eva Novak",       dept:"Engineering", floor:5, hours:7.6,  status:"active",   auth:"L3", in:"08:10", activity:"Network config" },
  { id:"EMP-099", name:"Ravi Sharma",     dept:"Security",    floor:1, hours:0.0,  status:"absent",   auth:"L3", in:"—",    activity:"Not checked in" },
  { id:"EMP-104", name:"Nina Petrov",     dept:"R&D",         floor:3, hours:0.0,  status:"absent",   auth:"L4", in:"—",    activity:"Not checked in" },
];

const DEPT_COLORS = {
  Engineering: "#00f5ff",
  Security:    "#ff2255",
  "R&D":       "#8b5cf6",
  Operations:  "#ffaa22",
  Management:  "#22ff88",
  HVAC:        "#00ddaa",
};

const FLOOR_OCCUPANCY = { 1:22, 2:31, 3:18, 4:12, 5:8 };
const FLOOR_CAPACITY  = { 1:40, 2:48, 3:30, 4:20, 5:15 };

// ─── Face ID simulation ────────────────────────────────────────────────────────
function FaceIDScan({ onComplete }) {
  const canvasRef = useRef();
  const [phase, setPhase]   = useState("scanning"); // scanning | matched | rejected
  const [target, setTarget] = useState(null);
  const rafRef = useRef();
  const startRef = useRef(Date.now());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    const draw = () => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = "rgba(2,8,22,0.95)";
      ctx.fillRect(0, 0, W, H);

      const isMatched  = phase === "matched";
      const isRejected = phase === "rejected";
      const scanColor  = isMatched ? "#22ff88" : isRejected ? "#ff2255" : "#00f5ff";

      // Face oval outline
      ctx.strokeStyle = scanColor + "88";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 8, 52, 68, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Corner brackets
      const bx = cx - 62, by = cy - 82, bw = 124, bh = 148;
      const bl = 18;
      ctx.strokeStyle = scanColor;
      ctx.lineWidth = 2.2;
      [[0,0],[1,0],[0,1],[1,1]].forEach(([sx,sy]) => {
        const px = bx + sx*bw, py = by + sy*bh;
        const dx = sx === 0 ? 1 : -1, dy = sy === 0 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx*bl, py); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + dy*bl); ctx.stroke();
      });

      if (phase === "scanning") {
        // Scan line sweeping down
        const scanY = by + ((elapsed * 0.6) % 1) * bh;
        const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 4);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, "#00f5ff55");
        ctx.fillStyle = grad;
        ctx.fillRect(bx, scanY - 18, bw, 22);

        // Grid overlay
        ctx.strokeStyle = "rgba(0,245,255,0.08)";
        ctx.lineWidth = 0.5;
        for (let gx = bx; gx <= bx + bw; gx += 12) {
          ctx.beginPath(); ctx.moveTo(gx, by); ctx.lineTo(gx, by + bh); ctx.stroke();
        }
        for (let gy = by; gy <= by + bh; gy += 12) {
          ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + bw, gy); ctx.stroke();
        }

        // Feature detection dots
        const features = [[cx-18,cy-20],[cx+18,cy-20],[cx,cy-8],[cx-10,cy+18],[cx+10,cy+18],[cx,cy+24]];
        features.forEach(([fx,fy]) => {
          const jitter = Math.sin(elapsed * 6 + fx) * 1.5;
          ctx.fillStyle = "#00f5ff88";
          ctx.beginPath();
          ctx.arc(fx + jitter, fy, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#00f5ff44";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(fx + jitter, fy, 6, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Status text
        ctx.fillStyle = "rgba(0,245,255,0.55)";
        ctx.font = "bold 9px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText("SCANNING BIOMETRICS...", cx, by + bh + 22);
        const dots = ".".repeat(Math.floor(elapsed * 2) % 4);
        ctx.fillStyle = "rgba(0,245,255,0.3)";
        ctx.fillText(`MATCHING DATABASE${dots}`, cx, by + bh + 36);
      } else {
        // Match / Reject result
        ctx.fillStyle = scanColor;
        ctx.font = "bold 11px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText(isMatched ? "✓ IDENTITY CONFIRMED" : "✗ UNAUTHORIZED", cx, by + bh + 22);
        if (isMatched && target) {
          ctx.fillStyle = scanColor + "bb";
          ctx.font = "9px 'Courier New'";
          ctx.fillText(target.name, cx, by + bh + 38);
          ctx.fillStyle = "rgba(255,255,255,0.3)";
          ctx.fillText(`${target.id} · ${target.dept} · ${target.auth}`, cx, by + bh + 52);
        }

        // Glow effect
        ctx.strokeStyle = scanColor + "33";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 52, 68, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, target]);

  // Auto-resolve after 2.8s
  useEffect(() => {
    if (phase !== "scanning") return;
    const t = setTimeout(() => {
      const roll = Math.random();
      if (roll > 0.18) {
        const emp = ALL_EMPLOYEES.filter(e => e.status !== "absent")[
          Math.floor(Math.random() * ALL_EMPLOYEES.filter(e => e.status !== "absent").length)
        ];
        setTarget(emp);
        setPhase("matched");
      } else {
        setPhase("rejected");
      }
    }, 2800);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "scanning") return;
    const t = setTimeout(() => {
      onComplete(phase === "matched" ? target : null);
    }, 1800);
    return () => clearTimeout(t);
  }, [phase, target, onComplete]);

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
      <canvas ref={canvasRef} width={240} height={280}
        style={{ borderRadius:8, border:"1px solid rgba(0,245,255,0.15)" }} />
    </div>
  );
}

// ─── Floor heatmap canvas ─────────────────────────────────────────────────────
function OccupancyHeatmap() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const floors = [5,4,3,2,1];
    const FH = H / floors.length;

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(2,8,22,0.95)";
      ctx.fillRect(0, 0, W, H);

      floors.forEach((f, i) => {
        const occ  = FLOOR_OCCUPANCY[f];
        const cap  = FLOOR_CAPACITY[f];
        const pct  = occ / cap;
        const y    = i * FH;
        const now  = Date.now() / 1000;

        // Heatmap gradient
        const r = Math.floor(pct * 255);
        const b = Math.floor((1 - pct) * 200);
        const grad = ctx.createLinearGradient(40, 0, W - 8, 0);
        grad.addColorStop(0, `rgba(${r},30,${b},0.05)`);
        grad.addColorStop(pct, `rgba(${r},30,${b},0.38)`);
        grad.addColorStop(1, "rgba(0,0,0,0.05)");
        ctx.fillStyle = grad;
        ctx.fillRect(40, y + 4, W - 48, FH - 8);

        // Occupancy bar
        const barW = (W - 52) * pct;
        const barGrad = ctx.createLinearGradient(40, 0, 40 + barW, 0);
        barGrad.addColorStop(0, pct > 0.8 ? "#ff4422" : pct > 0.6 ? "#ffaa22" : "#00f5ff");
        barGrad.addColorStop(1, pct > 0.8 ? "#ff220088" : pct > 0.6 ? "#ffaa2266" : "#00f5ff66");
        ctx.fillStyle = barGrad;
        ctx.fillRect(40, y + FH * 0.55, barW, FH * 0.28);

        // People dots (simulated positions)
        for (let p = 0; p < occ; p++) {
          const seed = f * 100 + p;
          const dx = 40 + ((seed * 73) % (W - 52));
          const dz = y + 6 + ((seed * 37) % (FH * 0.48));
          const pulse = 0.5 + 0.5 * Math.sin(now * 1.8 + seed * 0.4);
          ctx.fillStyle = `rgba(${r},${Math.floor(pulse * 80)},${b},${0.5 + pulse * 0.4})`;
          ctx.beginPath();
          ctx.arc(dx, dz, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Floor label
        ctx.fillStyle = pct > 0.8 ? "#ff4422" : pct > 0.6 ? "#ffaa22" : "rgba(0,245,255,0.65)";
        ctx.font = "bold 10px 'Courier New'";
        ctx.textAlign = "left";
        ctx.fillText(`F${f}`, 6, y + FH * 0.38);
        ctx.font = "8px 'Courier New'";
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillText(`${occ}/${cap}`, 6, y + FH * 0.65);

        // Divider
        if (i < floors.length - 1) {
          ctx.strokeStyle = "rgba(0,245,255,0.08)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, y + FH);
          ctx.lineTo(W, y + FH);
          ctx.stroke();
        }
      });

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas ref={canvasRef} width={280} height={200}
      style={{ width:"100%", borderRadius:6, display:"block" }} />
  );
}

// ─── Main HR Page ─────────────────────────────────────────────────────────────
export default function HRPage() {
  const [filter,      setFilter]      = useState("all");
  const [search,      setSearch]      = useState("");
  const [showFaceID,  setShowFaceID]  = useState(false);
  const [faceResult,  setFaceResult]  = useState(null);
  const [selectedEmp, setSelectedEmp] = useState(null);

  const deptList = useMemo(() => ["all", ...new Set(ALL_EMPLOYEES.map(e => e.dept))], []);

  const filtered = useMemo(() => ALL_EMPLOYEES.filter(e => {
    const matchDept   = filter === "all" || e.dept === filter;
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase())
      || e.id.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchSearch;
  }), [filter, search]);

  const stats = useMemo(() => ({
    total:    ALL_EMPLOYEES.length,
    present:  ALL_EMPLOYEES.filter(e => e.status !== "absent").length,
    overtime: ALL_EMPLOYEES.filter(e => e.status === "overtime").length,
    absent:   ALL_EMPLOYEES.filter(e => e.status === "absent").length,
    avgHours: (ALL_EMPLOYEES.filter(e=>e.hours>0).reduce((s,e)=>s+e.hours,0) /
               ALL_EMPLOYEES.filter(e=>e.hours>0).length).toFixed(1),
  }), []);

  const handleFaceComplete = (emp) => {
    setShowFaceID(false);
    setFaceResult(emp);
    setTimeout(() => setFaceResult(null), 4000);
  };

  return (
    <div style={{ padding:"20px 22px", height:"100%", overflowY:"auto",
      fontFamily:"'Exo 2',sans-serif", color:"#a0c8e0" }}>

      {/* Header */}
      <div style={{ marginBottom:18, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:16, fontWeight:700,
            color:"#00f5ff", letterSpacing:"0.12em", margin:0 }}>
            WORKFORCE INTELLIGENCE
          </h1>
          <p style={{ fontSize:10, color:"#2a4a5e", marginTop:3, letterSpacing:"0.08em" }}>
            AI-POWERED HR MONITORING · REAL-TIME PRESENCE TRACKING
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setShowFaceID(true); setFaceResult(null); }}
          style={{
            fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.12em",
            padding:"8px 16px", borderRadius:8, cursor:"pointer",
            border:"1px solid rgba(0,245,255,0.35)", background:"rgba(0,245,255,0.08)",
            color:"#00f5ff", boxShadow:"0 0 14px rgba(0,245,255,0.14)", transition:"all 0.2s",
          }}
        >
          ⬡ FACE ID SCAN
        </button>
      </div>

      {/* Face ID Result banner */}
      <AnimatePresence>
        {faceResult && (
          <motion.div
            initial={{ opacity:0, y:-12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            style={{
              marginBottom:12, padding:"10px 16px", borderRadius:8,
              background:"rgba(34,255,136,0.08)", border:"1px solid rgba(34,255,136,0.35)",
              display:"flex", alignItems:"center", gap:12,
            }}
          >
            <span style={{ color:"#22ff88", fontSize:16 }}>✓</span>
            <div>
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"10px", color:"#22ff88",
                fontWeight:700 }}>IDENTITY VERIFIED — {faceResult.name}</div>
              <div style={{ fontSize:"9px", color:"rgba(34,255,136,0.6)", marginTop:2 }}>
                {faceResult.id} · {faceResult.dept} · Clearance {faceResult.auth} · Floor {faceResult.floor}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, marginBottom:16 }}>
        {[
          { label:"TOTAL",    value:stats.total,    color:"#00f5ff" },
          { label:"PRESENT",  value:stats.present,  color:"#22ff88" },
          { label:"OVERTIME", value:stats.overtime, color:"#ffaa22" },
          { label:"ABSENT",   value:stats.absent,   color:"#ff2255" },
          { label:"AVG HRS",  value:stats.avgHours, color:"#8b5cf6" },
        ].map(k => (
          <div key={k.label} style={{
            padding:"10px 10px 8px", borderRadius:8,
            background:`${k.color}08`, border:`1px solid ${k.color}22`,
            textAlign:"center",
          }}>
            <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:18, fontWeight:700,
              color:k.color, textShadow:`0 0 10px ${k.color}55` }}>{k.value}</div>
            <div style={{ fontSize:"7.5px", color:"#2a4a5e", letterSpacing:"0.12em",
              marginTop:2, fontFamily:"'Orbitron',sans-serif" }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:14, alignItems:"start" }}>
        {/* Left: heatmap + dept breakdown */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ background:"rgba(0,8,22,0.6)", border:"1px solid rgba(0,245,255,0.1)",
            borderRadius:8, padding:"10px 10px 6px" }}>
            <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", color:"rgba(0,245,255,0.38)",
              letterSpacing:"0.18em", marginBottom:8 }}>FLOOR OCCUPANCY HEATMAP</p>
            <OccupancyHeatmap />
          </div>

          <div style={{ background:"rgba(0,8,22,0.6)", border:"1px solid rgba(0,245,255,0.1)",
            borderRadius:8, padding:"10px 12px" }}>
            <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", color:"rgba(0,245,255,0.38)",
              letterSpacing:"0.18em", marginBottom:10 }}>DEPARTMENT BREAKDOWN</p>
            {Object.entries(DEPT_COLORS).map(([dept, col]) => {
              const count = ALL_EMPLOYEES.filter(e => e.dept === dept && e.status !== "absent").length;
              const total = ALL_EMPLOYEES.filter(e => e.dept === dept).length;
              if (total === 0) return null;
              const pct = count / Math.max(1, total);
              return (
                <div key={dept} style={{ marginBottom:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                    <span style={{ fontSize:"9px", color:col, fontFamily:"'Orbitron',sans-serif",
                      letterSpacing:"0.06em" }}>{dept}</span>
                    <span style={{ fontSize:"9px", color:"rgba(255,255,255,0.3)", fontFamily:"monospace" }}>
                      {count}/{total}
                    </span>
                  </div>
                  <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.05)" }}>
                    <div style={{ height:"100%", width:`${pct*100}%`, borderRadius:3,
                      background:`linear-gradient(90deg,${col},${col}66)`,
                      transition:"width 0.6s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: employee table */}
        <div style={{ background:"rgba(0,8,22,0.6)", border:"1px solid rgba(0,245,255,0.1)",
          borderRadius:8, padding:"10px 12px" }}>
          {/* Filters */}
          <div style={{ display:"flex", gap:6, marginBottom:10, flexWrap:"wrap", alignItems:"center" }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name or ID..."
              style={{
                flex:1, minWidth:140, background:"rgba(0,245,255,0.05)",
                border:"1px solid rgba(0,245,255,0.15)", borderRadius:6,
                padding:"5px 10px", color:"#a0c8e0", fontSize:"10px",
                fontFamily:"'Exo 2',sans-serif", outline:"none",
              }}
            />
            {deptList.map(d => (
              <button key={d} type="button" onClick={() => setFilter(d)} style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:"7.5px", letterSpacing:"0.08em",
                padding:"4px 8px", borderRadius:5, cursor:"pointer",
                border: filter === d
                  ? `1px solid ${DEPT_COLORS[d] || "rgba(0,245,255,0.5)"}88`
                  : "1px solid rgba(0,245,255,0.1)",
                background: filter === d
                  ? `${DEPT_COLORS[d] || "#00f5ff"}12` : "transparent",
                color: filter === d
                  ? (DEPT_COLORS[d] || "#00f5ff") : "#2a4a5e",
              }}>
                {d === "all" ? "ALL" : d.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Table header */}
          <div style={{ display:"grid",
            gridTemplateColumns:"1fr 1fr 80px 72px 68px 80px",
            gap:6, padding:"4px 8px", marginBottom:4,
            fontFamily:"'Orbitron',sans-serif", fontSize:"7.5px",
            color:"#2a4a5e", letterSpacing:"0.1em", borderBottom:"1px solid rgba(0,245,255,0.06)" }}>
            <span>EMPLOYEE</span>
            <span>DEPARTMENT</span>
            <span>FLOOR</span>
            <span>HOURS</span>
            <span>AUTH</span>
            <span>ACTIVITY</span>
          </div>

          {/* Rows */}
          <div style={{ maxHeight:340, overflowY:"auto" }}>
            {filtered.map(emp => {
              const col = DEPT_COLORS[emp.dept] || "#00f5ff";
              const isAbsent   = emp.status === "absent";
              const isOvertime = emp.status === "overtime";
              const isSel      = selectedEmp?.id === emp.id;
              return (
                <motion.div
                  key={emp.id}
                  initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
                  onClick={() => setSelectedEmp(isSel ? null : emp)}
                  style={{
                    display:"grid", gridTemplateColumns:"1fr 1fr 80px 72px 68px 80px",
                    gap:6, padding:"7px 8px", borderRadius:6, cursor:"pointer",
                    marginBottom:3,
                    background: isSel ? `${col}10` : "transparent",
                    border: isSel ? `1px solid ${col}30` : "1px solid transparent",
                    opacity: isAbsent ? 0.42 : 1,
                    transition:"all 0.18s",
                  }}
                >
                  <div>
                    <div style={{ fontSize:"10px", color: isAbsent ? "#3a6278" : "#c0d8e8",
                      fontWeight:600 }}>{emp.name}</div>
                    <div style={{ fontSize:"8px", color:"#2a4a5e", fontFamily:"monospace" }}>{emp.id}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                    <div style={{ width:6, height:6, borderRadius:"50%", background:col,
                      flexShrink:0, boxShadow:`0 0 5px ${col}88` }} />
                    <span style={{ fontSize:"9px", color:col }}>{emp.dept}</span>
                  </div>
                  <span style={{ fontSize:"9px", color:"#3a6278", alignSelf:"center",
                    fontFamily:"monospace" }}>Floor {emp.floor}</span>
                  <div style={{ alignSelf:"center" }}>
                    <span style={{ fontSize:"10px", fontWeight:600,
                      color: isOvertime ? "#ffaa22" : isAbsent ? "#3a6278" : "#a0c8e0",
                      fontFamily:"monospace" }}>
                      {isAbsent ? "—" : `${emp.hours}h`}
                    </span>
                    {isOvertime && (
                      <span style={{ fontSize:"7px", color:"#ffaa22", display:"block",
                        fontFamily:"'Orbitron',sans-serif", letterSpacing:"0.06em" }}>OT</span>
                    )}
                  </div>
                  <span style={{ fontSize:"9px", color:"#3a6278", alignSelf:"center",
                    fontFamily:"monospace" }}>{emp.auth}</span>
                  <span style={{ fontSize:"8.5px", color: isAbsent ? "#ff2255" : "#3a6278",
                    alignSelf:"center", overflow:"hidden", textOverflow:"ellipsis",
                    whiteSpace:"nowrap" }}>{emp.activity}</span>
                </motion.div>
              );
            })}
          </div>

          {/* Selected employee detail */}
          <AnimatePresence>
            {selectedEmp && (
              <motion.div
                initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }}
                exit={{ opacity:0, height:0 }}
                style={{
                  marginTop:10, padding:"10px 12px", borderRadius:8, overflow:"hidden",
                  background: `${DEPT_COLORS[selectedEmp.dept] || "#00f5ff"}0a`,
                  border: `1px solid ${DEPT_COLORS[selectedEmp.dept] || "#00f5ff"}30`,
                }}
              >
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"start" }}>
                  <div>
                    <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"11px", fontWeight:700,
                      color: DEPT_COLORS[selectedEmp.dept] || "#00f5ff", marginBottom:4 }}>
                      {selectedEmp.name}
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 20px",
                      fontSize:"9px", color:"#3a6278" }}>
                      <span>ID: <span style={{color:"#a0c8e0"}}>{selectedEmp.id}</span></span>
                      <span>Floor: <span style={{color:"#a0c8e0"}}>{selectedEmp.floor}</span></span>
                      <span>Dept: <span style={{color:"#a0c8e0"}}>{selectedEmp.dept}</span></span>
                      <span>Auth: <span style={{color:"#a0c8e0"}}>{selectedEmp.auth}</span></span>
                      <span>Check-in: <span style={{color:"#a0c8e0"}}>{selectedEmp.in}</span></span>
                      <span>Hours: <span style={{color: selectedEmp.status==="overtime"?"#ffaa22":"#a0c8e0"}}>
                        {selectedEmp.hours}h {selectedEmp.status==="overtime"?"(OT)":""}
                      </span></span>
                      <span style={{gridColumn:"1/-1"}}>Activity: <span style={{color:"#a0c8e0"}}>
                        {selectedEmp.activity}
                      </span></span>
                    </div>
                  </div>
                  <div style={{ padding:"6px 10px", borderRadius:6, fontSize:"8px",
                    fontFamily:"'Orbitron',sans-serif", letterSpacing:"0.1em",
                    color: selectedEmp.status==="absent" ? "#ff2255"
                      : selectedEmp.status==="overtime" ? "#ffaa22" : "#22ff88",
                    border: `1px solid ${
                      selectedEmp.status==="absent" ? "#ff225530"
                      : selectedEmp.status==="overtime" ? "#ffaa2230" : "#22ff8830"}`,
                    background: `${
                      selectedEmp.status==="absent" ? "#ff2255"
                      : selectedEmp.status==="overtime" ? "#ffaa22" : "#22ff88"}0d`,
                  }}>
                    {selectedEmp.status.toUpperCase()}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Face ID Modal */}
      <AnimatePresence>
        {showFaceID && (
          <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            style={{
              position:"fixed", inset:0, background:"rgba(0,4,14,0.88)",
              display:"flex", alignItems:"center", justifyContent:"center",
              zIndex:100, backdropFilter:"blur(6px)",
            }}
            onClick={() => setShowFaceID(false)}
          >
            <motion.div
              initial={{ scale:0.88, opacity:0 }} animate={{ scale:1, opacity:1 }}
              exit={{ scale:0.88, opacity:0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background:"rgba(2,8,24,0.98)", border:"1px solid rgba(0,245,255,0.25)",
                borderRadius:14, padding:"24px", boxShadow:"0 0 60px rgba(0,245,255,0.14)",
              }}
            >
              <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"11px", color:"#00f5ff",
                letterSpacing:"0.16em", marginBottom:14, textAlign:"center" }}>
                BIOMETRIC FACE ID VERIFICATION
              </p>
              <FaceIDScan onComplete={handleFaceComplete} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
