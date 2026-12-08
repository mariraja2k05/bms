import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Camera data ──────────────────────────────────────────────────────────────
const CAMERAS = [
  { id:"CAM-001", name:"Main Lobby",        floor:1, zone:"Main Lobby",    status:"online",  type:"PTZ",   ptz:true  },
  { id:"CAM-002", name:"Security Hub",      floor:1, zone:"Security Hub",  status:"warning", type:"Fixed", ptz:false },
  { id:"CAM-003", name:"Server Room Entry", floor:1, zone:"Server Room",   status:"online",  type:"Fixed", ptz:false },
  { id:"CAM-004", name:"N Entrance",        floor:0, zone:"North Entry",   status:"online",  type:"PTZ",   ptz:true  },
  { id:"CAM-005", name:"S Entrance",        floor:0, zone:"South Entry",   status:"online",  type:"PTZ",   ptz:true  },
  { id:"CAM-006", name:"Office A Hall",     floor:2, zone:"Office A",      status:"online",  type:"Wide",  ptz:false },
  { id:"CAM-007", name:"Meeting Room",      floor:2, zone:"Meeting Rm",    status:"online",  type:"Fixed", ptz:false },
  { id:"CAM-008", name:"Office Corridor",   floor:2, zone:"Corridor",      status:"online",  type:"Wide",  ptz:false },
  { id:"CAM-009", name:"Research Lab",      floor:3, zone:"Research Lab",  status:"online",  type:"PTZ",   ptz:true  },
  { id:"CAM-010", name:"Control Room",      floor:3, zone:"Control Room",  status:"online",  type:"Fixed", ptz:false },
  { id:"CAM-011", name:"Workshop",          floor:3, zone:"Workshop",      status:"offline", type:"Fixed", ptz:false },
  { id:"CAM-012", name:"Executive Floor",   floor:4, zone:"Executive A",   status:"online",  type:"Wide",  ptz:false },
  { id:"CAM-013", name:"Boardroom",         floor:4, zone:"Boardroom",     status:"online",  type:"Fixed", ptz:false },
  { id:"CAM-014", name:"HVAC Level",        floor:5, zone:"HVAC Central",  status:"online",  type:"Fixed", ptz:false },
  { id:"CAM-015", name:"Parking Level",     floor:0, zone:"Parking",       status:"offline", type:"Wide",  ptz:false },
];

// ─── AI alert types ───────────────────────────────────────────────────────────
const AI_ALERTS = [
  { type:"unauthorized_access",   label:"Unauthorized Access",     severity:"critical", col:"#ff2255" },
  { type:"loitering",             label:"Loitering Detected",      severity:"warning",  col:"#ffaa22" },
  { type:"tailgating",            label:"Tailgating Alert",        severity:"critical", col:"#ff2255" },
  { type:"motion_after_hours",    label:"After-Hours Motion",      severity:"critical", col:"#ff2255" },
  { type:"unattended_object",     label:"Unattended Object",       severity:"warning",  col:"#ffaa22" },
  { type:"crowd_density",         label:"High Crowd Density",      severity:"warning",  col:"#ffaa22" },
  { type:"face_not_recognized",   label:"Unknown Person",          severity:"critical", col:"#ff2255" },
  { type:"slip_fall",             label:"Slip / Fall Detected",    severity:"critical", col:"#ff2255" },
  { type:"object_left_behind",    label:"Object Left Behind",      severity:"warning",  col:"#ffaa22" },
  { type:"running_detected",      label:"Running in Restricted Zone", severity:"warning", col:"#ffaa22" },
];

// ─── AI surveillance hook ─────────────────────────────────────────────────────
function useAISurveillance() {
  const [alerts, setAlerts]           = useState([]);
  const [activeAlerts, setActiveAlerts] = useState({}); // camId → alert
  const [totalDetections, setTotal]   = useState(142); // start from plausible number
  const onlineCams = CAMERAS.filter(c => c.status !== "offline");

  useEffect(() => {
    const iv = setInterval(() => {
      if (Math.random() > 0.32) return; // ~32% chance per tick
      const cam   = onlineCams[Math.floor(Math.random() * onlineCams.length)];
      const def   = AI_ALERTS[Math.floor(Math.random() * AI_ALERTS.length)];
      const conf  = Math.round((0.62 + Math.random() * 0.34) * 100);
      const now   = new Date().toLocaleTimeString("en-US", { hour12:false });
      const alert = { id: Date.now(), camId: cam.id, camName: cam.name, floor: cam.floor, zone: cam.zone, ...def, confidence: conf, time: now };
      setAlerts(prev => [alert, ...prev].slice(0, 30));
      setActiveAlerts(prev => ({ ...prev, [cam.id]: alert }));
      setTotal(n => n + 1);
      setTimeout(() => {
        setActiveAlerts(prev => {
          const n = { ...prev };
          if (n[cam.id]?.id === alert.id) delete n[cam.id];
          return n;
        });
      }, 9000);
    }, 3500);
    return () => clearInterval(iv);
  }, []);

  return { alerts, activeAlerts, totalDetections };
}

// ─── Animated canvas camera feed ──────────────────────────────────────────────
function CameraFeed({ camera, isSelected, alertData, onSelect }) {
  const canvasRef = useRef();
  const stateRef  = useRef({
    blobs: [], frame: 0, alert: alertData, bboxTarget: null, bboxCurrent: null,
  });

  // Sync alert into ref so RAF sees latest value without re-running effect
  useEffect(() => { stateRef.current.alert = alertData; }, [alertData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    // Blobs = simulated people silhouettes
    stateRef.current.blobs = camera.status === "offline" ? [] :
      Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, i) => ({
        x: W * (0.15 + i * 0.28 + Math.random() * 0.12),
        y: H * (0.55 + Math.random() * 0.2),
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.06,
        w: 14 + Math.random() * 8,
        h: 26 + Math.random() * 10,
        hue: Math.random() > 0.5 ? 185 : 195,
      }));

    let rafId;

    function draw() {
      const s = stateRef.current;
      s.frame++;
      const f = s.frame;

      if (camera.status === "offline") {
        ctx.fillStyle = "#030810";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(255,34,85,0.5)";
        ctx.font = `bold ${Math.floor(W / 14)}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText("NO SIGNAL", W / 2, H / 2 - 4);
        ctx.fillStyle = "rgba(255,34,85,0.25)";
        ctx.font = `${Math.floor(W / 18)}px monospace`;
        ctx.fillText(camera.id, W / 2, H / 2 + 10);
        rafId = requestAnimationFrame(draw);
        return;
      }

      // Dark background
      ctx.fillStyle = "rgba(3,9,22,0.96)";
      ctx.fillRect(0, 0, W, H);

      // Perspective floor lines (depth cues)
      ctx.strokeStyle = "rgba(0,245,255,0.035)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 5; i++) {
        const yp = H * (0.58 + i * 0.09);
        ctx.beginPath(); ctx.moveTo(0, yp); ctx.lineTo(W, yp); ctx.stroke();
      }
      // Vertical wall lines
      ctx.beginPath(); ctx.moveTo(W * 0.05, H * 0.1); ctx.lineTo(W * 0.05, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W * 0.95, H * 0.1); ctx.lineTo(W * 0.95, H); ctx.stroke();

      // Moving blobs (people)
      s.blobs.forEach(b => {
        b.x += b.vx + Math.sin(f * 0.018 + b.y) * 0.08;
        b.y += b.vy;
        if (b.x < b.w)     { b.x = b.w;     b.vx =  Math.abs(b.vx); }
        if (b.x > W - b.w) { b.x = W - b.w; b.vx = -Math.abs(b.vx); }
        if (b.y < H * 0.4 || b.y > H * 0.88) b.vy *= -1;

        // Body glow
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.w);
        g.addColorStop(0, `hsla(${b.hue},80%,60%,0.13)`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.w, b.h, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Horizontal scan line sweep
      const scanY = ((f * 1.4) % H);
      ctx.fillStyle = "rgba(0,245,255,0.055)";
      ctx.fillRect(0, scanY, W, 1.5);

      // Film grain
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
      }

      // ── AI bounding box ──
      if (s.alert) {
        const pulse = (Math.sin(f * 0.12) + 1) / 2;
        const bx = W * 0.22, by = H * 0.2, bw = W * 0.56, bh = H * 0.52;
        const col = s.alert.severity === "critical" ? `rgba(255,34,85,${0.45 + pulse * 0.45})` : `rgba(255,170,34,${0.45 + pulse * 0.35})`;
        const solidCol = s.alert.severity === "critical" ? "#ff2255" : "#ffaa22";

        // Dashed rect
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);

        // Corner brackets
        const bl = 9;
        ctx.strokeStyle = solidCol;
        ctx.lineWidth = 2;
        [[bx, by, bl, bl], [bx+bw-bl, by, bl, bl], [bx, by+bh-bl, bl, bl], [bx+bw-bl, by+bh-bl, bl, bl]].forEach(([cx, cy, cw, ch], i) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + (i<2?cw:0)); ctx.lineTo(cx, cy + (i<2?0:ch)); ctx.lineTo(cx + cw, cy + (i<2?0:ch));
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx + (i%2===0?0:cw), cy); ctx.lineTo(cx + (i%2===0?cw:0), cy); ctx.lineTo(cx + (i%2===0?cw:0), cy + (i<2?ch:0));
          ctx.stroke();
        });

        // Label background + text
        const labelText = s.alert.label.toUpperCase();
        ctx.font = `bold ${Math.floor(W / 19)}px monospace`;
        const tw = ctx.measureText(labelText).width;
        ctx.fillStyle = s.alert.severity === "critical" ? "rgba(255,34,85,0.75)" : "rgba(255,170,34,0.75)";
        ctx.fillRect(bx, by - 14, tw + 8, 14);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.fillText(labelText, bx + 3, by - 2);

        // Confidence
        ctx.fillStyle = solidCol;
        ctx.font = `${Math.floor(W / 20)}px monospace`;
        ctx.fillText(`${s.alert.confidence}%`, bx + bw - 28, by + bh + 11);
      }

      // ── Overlays ──
      const tsStr = new Date().toLocaleTimeString("en-US", { hour12:false });
      ctx.fillStyle = "rgba(0,245,255,0.65)";
      ctx.font = `${Math.floor(W / 19)}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText(tsStr, 4, 12);

      // REC dot
      if (Math.sin(f * 0.055) > 0) {
        ctx.fillStyle = "#ff2255";
        ctx.beginPath(); ctx.arc(W - 10, 8, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,34,85,0.75)";
      ctx.textAlign = "right";
      ctx.font = `${Math.floor(W / 20)}px monospace`;
      ctx.fillText("REC", W - 16, 12);

      // Camera name bottom
      ctx.fillStyle = "rgba(0,245,255,0.55)";
      ctx.textAlign = "left";
      ctx.font = `${Math.floor(W / 20)}px monospace`;
      ctx.fillText(camera.id, 4, H - 12);
      ctx.fillStyle = "rgba(160,220,255,0.45)";
      ctx.fillText(camera.name, 4, H - 2);

      // CAM type badge
      ctx.fillStyle = camera.ptz ? "rgba(139,92,246,0.6)" : "rgba(0,245,255,0.25)";
      ctx.textAlign = "right";
      ctx.fillText(camera.type, W - 4, H - 2);

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [camera]);

  const hasAlert = !!alertData;
  const borderCol = hasAlert
    ? (alertData.severity === "critical" ? "rgba(255,34,85,0.65)" : "rgba(255,170,34,0.55)")
    : isSelected ? "rgba(0,245,255,0.55)" : "rgba(0,245,255,0.1)";

  return (
    <div
      onClick={() => onSelect(camera.id)}
      style={{
        border: `1px solid ${borderCol}`,
        borderRadius: 7,
        overflow: "hidden",
        cursor: camera.status === "offline" ? "default" : "pointer",
        position: "relative",
        boxShadow: hasAlert
          ? `0 0 18px ${alertData.severity === "critical" ? "rgba(255,34,85,0.3)" : "rgba(255,170,34,0.2)"}`
          : isSelected ? "0 0 14px rgba(0,245,255,0.2)" : "none",
        transition: "box-shadow 0.2s, border-color 0.2s",
      }}
    >
      <canvas ref={canvasRef} width={220} height={132} style={{ display:"block", width:"100%", height:"auto" }} />
      {/* Floor badge */}
      <div style={{
        position:"absolute", top:4, right:4,
        fontFamily:"'Orbitron',sans-serif", fontSize:"7px", letterSpacing:"0.06em",
        background:"rgba(2,10,24,0.75)", border:"1px solid rgba(0,245,255,0.2)",
        borderRadius:3, padding:"1px 5px", color:"rgba(0,245,255,0.7)",
      }}>
        {camera.floor === 0 ? "EXT" : `F${camera.floor}`}
      </div>
      {/* Alert pulse overlay */}
      {hasAlert && (
        <div style={{
          position:"absolute", inset:0, pointerEvents:"none",
          background: alertData.severity === "critical"
            ? "linear-gradient(135deg,rgba(255,34,85,0.06) 0%,transparent 60%)"
            : "linear-gradient(135deg,rgba(255,170,34,0.06) 0%,transparent 60%)",
          animation:"ping-slow 2s ease-in-out infinite",
        }} />
      )}
    </div>
  );
}

// ─── Single alert row ─────────────────────────────────────────────────────────
function AlertRow({ alert, index }) {
  return (
    <motion.div
      key={alert.id}
      initial={{ opacity:0, x:18 }}
      animate={{ opacity:1, x:0 }}
      exit={{ opacity:0, x:-18 }}
      transition={{ duration:0.28 }}
      style={{
        display:"flex", alignItems:"flex-start", gap:8,
        padding:"8px 10px",
        background: alert.severity === "critical" ? "rgba(255,34,85,0.05)" : "rgba(255,170,34,0.04)",
        border: `1px solid ${alert.col}22`,
        borderLeft: `3px solid ${alert.col}`,
        borderRadius:6, marginBottom:5,
      }}
    >
      {/* Severity dot */}
      <div style={{ width:7, height:7, borderRadius:"50%", background:alert.col, marginTop:3, flexShrink:0, boxShadow:`0 0 6px ${alert.col}` }} />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"9.5px", color:alert.col, fontWeight:700, letterSpacing:"0.04em", marginBottom:2 }}>
          {alert.label}
        </div>
        <div style={{ fontFamily:"monospace", fontSize:"8.5px", color:"#3a6278", lineHeight:1.5 }}>
          <span style={{ color:"#4a8aaa" }}>{alert.camId}</span>
          {" · "}
          <span>{alert.zone}</span>
          {" · "}
          <span>Floor {alert.floor === 0 ? "EXT" : alert.floor}</span>
        </div>
        <div style={{ fontFamily:"monospace", fontSize:"8px", color:"#2a5060", marginTop:2 }}>
          Confidence: <span style={{ color:alert.col }}>  {alert.confidence}%</span>
          {"  ·  "}
          {alert.time}
        </div>
      </div>
      <div style={{
        fontFamily:"'Orbitron',sans-serif", fontSize:"7px", letterSpacing:"0.08em",
        color: alert.severity === "critical" ? "#ff2255" : "#ffaa22",
        background: alert.severity === "critical" ? "rgba(255,34,85,0.12)" : "rgba(255,170,34,0.1)",
        border: `1px solid ${alert.col}33`,
        borderRadius:3, padding:"2px 6px", flexShrink:0,
        alignSelf:"center",
      }}>
        {alert.severity.toUpperCase()}
      </div>
    </motion.div>
  );
}

// ─── Stat chip ────────────────────────────────────────────────────────────────
function StatChip({ label, value, col, sub }) {
  return (
    <div style={{
      flex:1, background:"rgba(2,10,24,0.6)", border:`1px solid ${col}22`,
      borderRadius:10, padding:"12px 16px",
      borderTop:`2px solid ${col}`,
    }}>
      <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"20px", fontWeight:700, color:col, textShadow:`0 0 14px ${col}55`, letterSpacing:"0.04em" }}>{value}</div>
      <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", color:"#3a6278", letterSpacing:"0.1em", marginTop:2 }}>{label}</div>
      {sub && <div style={{ fontFamily:"monospace", fontSize:"8px", color:col, opacity:0.6, marginTop:1 }}>{sub}</div>}
    </div>
  );
}

// ─── Floor filter chip ────────────────────────────────────────────────────────
function FloorChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px", letterSpacing:"0.08em",
        color: active ? "#020810" : "#3a6278",
        background: active ? "#00f5ff" : "rgba(0,245,255,0.06)",
        border: `1px solid ${active ? "#00f5ff" : "rgba(0,245,255,0.15)"}`,
        borderRadius:5, padding:"4px 10px", cursor:"pointer", transition:"all 0.15s",
      }}
    >
      {label}
    </button>
  );
}

// ─── Main Security Page ───────────────────────────────────────────────────────
export default function SecurityPage() {
  const [selectedCam, setSelectedCam]   = useState("CAM-001");
  const [floorFilter, setFloorFilter]   = useState("ALL");
  const [showOnlyAlerts, setShowOnlyAlerts] = useState(false);
  const { alerts, activeAlerts, totalDetections } = useAISurveillance();

  const onlineCams  = CAMERAS.filter(c => c.status === "online").length;
  const offlineCams = CAMERAS.filter(c => c.status === "offline").length;
  const warnCams    = CAMERAS.filter(c => c.status === "warning").length;
  const alertCount  = Object.keys(activeAlerts).length;
  const critCount   = Object.values(activeAlerts).filter(a => a.severity === "critical").length;

  const floors = ["ALL", "EXT", "1", "2", "3", "4", "5"];

  const filteredCams = CAMERAS.filter(c => {
    if (floorFilter === "ALL") return true;
    if (floorFilter === "EXT") return c.floor === 0;
    return String(c.floor) === floorFilter;
  }).filter(c => !showOnlyAlerts || !!activeAlerts[c.id]);

  return (
    <div style={{ minHeight:"100vh" }}>
      {/* Page header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <div>
          <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.18em", color:"#3a6278", marginBottom:4 }}>
            SECURITY OPERATIONS CENTER
          </div>
          <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"22px", fontWeight:800, color:"#c0e8ff", margin:0 }}>
            CCTV <span style={{ color:"#00f5ff" }}>&</span> AI Surveillance
          </h1>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {/* AI model status pill */}
          <div style={{
            fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px", letterSpacing:"0.1em",
            background:"rgba(139,92,246,0.12)", border:"1px solid rgba(139,92,246,0.3)",
            borderRadius:20, padding:"6px 14px", color:"#a78bfa",
            display:"flex", alignItems:"center", gap:6,
          }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"#8b5cf6", boxShadow:"0 0 8px #8b5cf6", animation:"ping-slow 1.5s ease-in-out infinite" }} />
            AI MODEL ACTIVE · YOLO-v8-BMS
          </div>
          {/* Live badge */}
          <div className="badge-live">LIVE</div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:"flex", gap:12, marginBottom:20 }}>
        <StatChip label="CAMERAS ONLINE"  value={onlineCams}        col="#00f5ff"  sub={`of ${CAMERAS.length} total`} />
        <StatChip label="OFFLINE"         value={offlineCams}       col="#ff2255"  sub={warnCams > 0 ? `${warnCams} degraded` : "all systems ok"} />
        <StatChip label="ACTIVE ALERTS"   value={alertCount}        col={alertCount > 0 ? "#ffaa22" : "#00f5ff"} sub={critCount > 0 ? `${critCount} critical` : "no critical"} />
        <StatChip label="AI DETECTIONS"   value={totalDetections}   col="#8b5cf6"  sub="total today" />
        <StatChip label="AI ACCURACY"     value="94.2%"             col="#10b981"  sub="rolling 7-day" />
      </div>

      {/* Main layout */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:16, alignItems:"start" }}>

        {/* ── Left: camera grid ── */}
        <div>
          {/* Toolbar */}
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, flexWrap:"wrap" }}>
            <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px", color:"#3a6278", letterSpacing:"0.1em", marginRight:4 }}>FLOOR</span>
            {floors.map(f => (
              <FloorChip key={f} label={f} active={floorFilter === f} onClick={() => setFloorFilter(f)} />
            ))}
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:6 }}>
              <button
                onClick={() => setShowOnlyAlerts(p => !p)}
                style={{
                  fontFamily:"'Orbitron',sans-serif", fontSize:"8px", letterSpacing:"0.08em",
                  color: showOnlyAlerts ? "#020810" : "#ffaa22",
                  background: showOnlyAlerts ? "#ffaa22" : "rgba(255,170,34,0.08)",
                  border:`1px solid ${showOnlyAlerts ? "#ffaa22" : "rgba(255,170,34,0.25)"}`,
                  borderRadius:5, padding:"4px 10px", cursor:"pointer", transition:"all 0.15s",
                }}
              >
                {showOnlyAlerts ? "★ ALERTS ONLY" : "☆ SHOW ALERTS"}
              </button>
            </div>
          </div>

          {/* Camera grid */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
            {filteredCams.map(cam => (
              <CameraFeed
                key={cam.id}
                camera={cam}
                isSelected={selectedCam === cam.id}
                alertData={activeAlerts[cam.id] || null}
                onSelect={setSelectedCam}
              />
            ))}
            {filteredCams.length === 0 && (
              <div style={{ gridColumn:"1/-1", textAlign:"center", padding:32, color:"#3a6278", fontFamily:"'Orbitron',sans-serif", fontSize:"10px", letterSpacing:"0.1em" }}>
                NO CAMERAS MATCH FILTER
              </div>
            )}
          </div>

          {/* Selected camera detail bar */}
          {selectedCam && (() => {
            const cam = CAMERAS.find(c => c.id === selectedCam);
            if (!cam) return null;
            const al = activeAlerts[cam.id];
            return (
              <div style={{
                marginTop:12, padding:"10px 14px",
                background:"rgba(2,10,24,0.6)", border:"1px solid rgba(0,245,255,0.12)",
                borderRadius:8, display:"flex", alignItems:"center", gap:16,
              }}>
                <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"11px", fontWeight:700, color:"#00f5ff" }}>{cam.id}</div>
                <div style={{ fontFamily:"monospace", fontSize:"9px", color:"#4a8aaa" }}>{cam.name} · {cam.zone} · Floor {cam.floor === 0 ? "EXT" : cam.floor}</div>
                <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", color: cam.status === "online" ? "#10b981" : cam.status === "warning" ? "#ffaa22" : "#ff2255", marginLeft:"auto" }}>
                  ● {cam.status.toUpperCase()}
                </div>
                <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", color:"#8b5cf6" }}>{cam.type}{cam.ptz ? " · PTZ" : ""}</div>
                {al && (
                  <div style={{
                    fontFamily:"'Orbitron',sans-serif", fontSize:"8px", letterSpacing:"0.06em",
                    color:al.col, background:`${al.col}18`, border:`1px solid ${al.col}44`,
                    borderRadius:4, padding:"2px 8px",
                  }}>
                    ⚠ {al.label}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* ── Right: AI alert feed ── */}
        <div>
          {/* AI model card */}
          <div style={{
            background:"rgba(2,10,24,0.65)", border:"1px solid rgba(139,92,246,0.2)",
            borderRadius:10, padding:"14px 16px", marginBottom:12,
            borderTop:"2px solid rgba(139,92,246,0.5)",
          }}>
            <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.12em", color:"#3a6278", marginBottom:8 }}>
              AI THREAT DETECTION ENGINE
            </div>
            {[
              ["Model",     "YOLO-v8-BMS v2.4",   "#a78bfa"],
              ["Mode",      "Real-time Inference", "#00f5ff"],
              ["Cameras",   `${onlineCams} live streams`, "#00f5ff"],
              ["Latency",   "38ms avg",             "#10b981"],
              ["Threats",   `${totalDetections} today`, "#ffaa22"],
            ].map(([k, v, col]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontFamily:"monospace", fontSize:"8.5px" }}>
                <span style={{ color:"#3a6278" }}>{k}</span>
                <span style={{ color:col }}>{v}</span>
              </div>
            ))}

            {/* Alert type breakdown */}
            <div style={{ marginTop:10, borderTop:"1px solid rgba(0,245,255,0.08)", paddingTop:8 }}>
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"7.5px", letterSpacing:"0.1em", color:"#2a4a5a", marginBottom:6 }}>DETECTION BREAKDOWN</div>
              {[
                ["Unauthorized Access", 38, "#ff2255"],
                ["After-Hours Motion",  29, "#ff2255"],
                ["Loitering",           21, "#ffaa22"],
                ["Unattended Object",   12, "#ffaa22"],
              ].map(([label, pct, col]) => (
                <div key={label} style={{ marginBottom:5 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontFamily:"monospace", fontSize:"7.5px", color:"#3a6278", marginBottom:2 }}>
                    <span>{label}</span><span style={{ color:col }}>{pct}%</span>
                  </div>
                  <div style={{ height:3, borderRadius:2, background:"rgba(0,245,255,0.07)" }}>
                    <div style={{ height:"100%", width:`${pct}%`, borderRadius:2, background:col, boxShadow:`0 0 6px ${col}66` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live alert stream */}
          <div style={{ background:"rgba(2,10,24,0.55)", border:"1px solid rgba(0,245,255,0.1)", borderRadius:10, overflow:"hidden" }}>
            <div style={{
              padding:"10px 14px", borderBottom:"1px solid rgba(0,245,255,0.08)",
              display:"flex", alignItems:"center", justifyContent:"space-between",
            }}>
              <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"9px", color:"#3a6278", letterSpacing:"0.1em" }}>LIVE ALERT STREAM</span>
              {alertCount > 0 && (
                <span style={{
                  fontFamily:"'Orbitron',sans-serif", fontSize:"7.5px",
                  background:"rgba(255,34,85,0.15)", border:"1px solid rgba(255,34,85,0.35)",
                  borderRadius:10, padding:"2px 8px", color:"#ff2255",
                }}>
                  {alertCount} ACTIVE
                </span>
              )}
            </div>
            <div style={{ maxHeight:440, overflowY:"auto", padding:"8px 10px" }}>
              <AnimatePresence initial={false}>
                {alerts.length === 0 ? (
                  <div style={{ textAlign:"center", padding:24, color:"#2a4a5a", fontFamily:"monospace", fontSize:"9px" }}>
                    Monitoring… no alerts yet
                  </div>
                ) : (
                  alerts.map((a, i) => <AlertRow key={a.id} alert={a} index={i} />)
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Camera legend */}
          <div style={{
            marginTop:12, background:"rgba(2,10,24,0.5)", border:"1px solid rgba(0,245,255,0.08)",
            borderRadius:8, padding:"10px 14px",
          }}>
            <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px", letterSpacing:"0.1em", color:"#2a4a5a", marginBottom:8 }}>CAMERA STATUS</div>
            {[
              ["Online",   onlineCams,  "#00f5ff"],
              ["Degraded", warnCams,    "#ffaa22"],
              ["Offline",  offlineCams, "#ff2255"],
            ].map(([label, count, col]) => (
              <div key={label} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:col, boxShadow:`0 0 5px ${col}` }} />
                <span style={{ fontFamily:"monospace", fontSize:"8.5px", color:"#3a6278", flex:1 }}>{label}</span>
                <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"10px", color:col }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
