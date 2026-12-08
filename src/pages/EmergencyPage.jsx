import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Building layout constants ─────────────────────────────────────────────────
const FLOORS = [1, 2, 3, 4, 5];
const FLOOR_RISK = { 1:0.40, 2:0.15, 3:0.88, 4:0.20, 5:0.62 };
const FLOOR_OCC  = { 1:22,   2:31,   3:18,   4:12,   5:8    };

// ─── Fire spread simulation ───────────────────────────────────────────────────
const GRID_W = 24, GRID_H = 18;

function makeGrid(floorRisk) {
  return Array.from({ length: GRID_H }, (_, r) =>
    Array.from({ length: GRID_W }, (_, c) => {
      const center = Math.hypot(c - GRID_W / 2, r - GRID_H / 2) < 2.5;
      const state  = center && floorRisk > 0.5 ? "burning" : "clear";
      const fuel   = 0.3 + Math.random() * 0.7;
      return { state, fuel, heat: state === "burning" ? 1 : 0 };
    })
  );
}

function tickGrid(grid) {
  const next = grid.map(row => row.map(c => ({ ...c })));
  const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
  for (let r = 0; r < GRID_H; r++) {
    for (let c = 0; c < GRID_W; c++) {
      const cell = grid[r][c];
      if (cell.state === "burning") {
        next[r][c].heat = Math.min(1, cell.heat + 0.04);
        // Burn out
        next[r][c].fuel = Math.max(0, cell.fuel - 0.018);
        if (next[r][c].fuel <= 0) next[r][c].state = "burnt";
        // Spread
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= GRID_H || nc < 0 || nc >= GRID_W) continue;
          if (grid[nr][nc].state === "clear") {
            const prob = 0.022 * grid[nr][nc].fuel * (Math.random() * 1.8);
            if (prob > 0.018) next[nr][nc].state = "burning";
          }
        }
      } else if (cell.state === "burning") {
        next[r][c].heat = Math.max(0, cell.heat - 0.04);
      }
    }
  }
  return next;
}

// ─── Fire simulation canvas ───────────────────────────────────────────────────
function FireCanvas({ grid, evacuees, showRoutes }) {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx    = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const CW = W / GRID_W, CH = H / GRID_H;
    const now = Date.now() / 1000;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#020810";
    ctx.fillRect(0, 0, W, H);

    // Draw grid cells
    for (let r = 0; r < GRID_H; r++) {
      for (let c = 0; c < GRID_W; c++) {
        const cell = grid[r][c];
        const x = c * CW, y = r * CH;

        if (cell.state === "burning") {
          const flicker = 0.7 + 0.3 * Math.sin(now * 12 + r * 2.3 + c * 1.7);
          const heat    = cell.heat * flicker;
          ctx.fillStyle = `rgba(255,${Math.floor(60 + (1-heat)*80)},0,${heat * 0.9})`;
          ctx.fillRect(x, y, CW, CH);
          // Ember glow
          ctx.fillStyle = `rgba(255,220,0,${heat * 0.4 * flicker})`;
          ctx.fillRect(x + CW*0.2, y + CH*0.2, CW*0.6, CH*0.6);
        } else if (cell.state === "burnt") {
          ctx.fillStyle = `rgba(20,8,4,${cell.heat + 0.3})`;
          ctx.fillRect(x, y, CW, CH);
          ctx.fillStyle = "rgba(80,30,10,0.25)";
          ctx.fillRect(x, y, CW, CH);
        } else {
          ctx.fillStyle = `rgba(0,245,255,${cell.fuel * 0.04})`;
          ctx.fillRect(x, y, CW, CH);
        }

        // Grid lines
        ctx.strokeStyle = "rgba(0,245,255,0.05)";
        ctx.lineWidth = 0.4;
        ctx.strokeRect(x, y, CW, CH);
      }
    }

    // Smoke plumes
    for (let r = 0; r < GRID_H; r++) {
      for (let c = 0; c < GRID_W; c++) {
        if (grid[r][c].state === "burning" && Math.random() > 0.8) {
          const x = c * CW + CW/2, y = r * CH;
          const grad = ctx.createRadialGradient(x, y, 0, x, y - 8, 14);
          grad.addColorStop(0, `rgba(60,40,30,${0.45 * grid[r][c].heat})`);
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(x + Math.sin(now*3+c)*4, y - 8, 10, 14, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Evacuation routes
    if (showRoutes) {
      const routes = [
        [[GRID_W/2, GRID_H-1],[GRID_W/2, 0]],
        [[1, GRID_H/2],[GRID_W-1, GRID_H/2]],
        [[1,1],[GRID_W-1, GRID_H-1]],
      ];
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.8;
      routes.forEach((pts, ri) => {
        const t = ((now * 0.7 + ri * 0.4) % 1);
        const alpha = 0.35 + Math.sin(now * 2.4 + ri) * 0.15;
        ctx.strokeStyle = `rgba(255,238,0,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * CW, pts[0][1] * CH);
        ctx.lineTo(pts[1][0] * CW, pts[1][1] * CH);
        ctx.stroke();
        // Moving arrow
        const px = pts[0][0]*CW + (pts[1][0]-pts[0][0])*CW*t;
        const py = pts[0][1]*CH + (pts[1][1]-pts[0][1])*CH*t;
        ctx.fillStyle = `rgba(255,238,0,${0.8 - t * 0.5})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.setLineDash([]);
    }

    // Evacuee dots
    evacuees.forEach(ev => {
      const ex = ev.x * CW, ey = ev.y * CH;
      const panic = ev.panic ? (0.6 + Math.sin(now * 8 + ev.id) * 0.4) : 1;
      ctx.fillStyle = ev.panic ? `rgba(255,80,0,${panic})` : "rgba(0,245,255,0.7)";
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, Math.PI * 2);
      ctx.fill();
      // Safe-zone indicator ring if near exit
      if (ev.x < 2 || ev.x > GRID_W-2 || ev.y < 2 || ev.y > GRID_H-2) {
        ctx.strokeStyle = "rgba(34,255,136,0.6)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Building boundary
    ctx.strokeStyle = "rgba(0,245,255,0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, W-4, H-4);

    // Exit labels
    ctx.fillStyle = "rgba(34,255,136,0.7)";
    ctx.font = "bold 7px 'Courier New'";
    ctx.textAlign = "center";
    ctx.fillText("EXIT N", W/2, 10);
    ctx.fillText("EXIT S", W/2, H-3);
    ctx.textAlign = "left";
    ctx.fillText("EXIT W", 2, H/2);
    ctx.textAlign = "right";
    ctx.fillText("EXIT E", W-2, H/2);
  });

  return (
    <canvas ref={canvasRef} width={GRID_W * 16} height={GRID_H * 16}
      style={{ borderRadius:6, display:"block", width:"100%", imageRendering:"pixelated" }} />
  );
}

// ─── Threat node network ───────────────────────────────────────────────────────
function ThreatNetCanvas({ active }) {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    const nodes = [
      { id:"GW", label:"Gateway",     x:0.5, y:0.08, state:"clean"    },
      { id:"F1", label:"Floor 1 SW",  x:0.2, y:0.28, state:"clean"    },
      { id:"F2", label:"Floor 2 SW",  x:0.4, y:0.28, state:active?"infected":"clean" },
      { id:"F3", label:"Floor 3 SW",  x:0.6, y:0.28, state:active?"critical":"clean" },
      { id:"F4", label:"Floor 4 SW",  x:0.8, y:0.28, state:"clean"    },
      { id:"SR", label:"Server Room", x:0.35,y:0.55,  state:active?"infected":"clean" },
      { id:"DB", label:"Database",    x:0.65,y:0.55,  state:"clean"    },
      { id:"WS", label:"Workstation", x:0.25,y:0.76,  state:active?"infected":"clean" },
      { id:"AP", label:"Access Pts",  x:0.5, y:0.76,  state:active?"infected":"clean" },
      { id:"CM", label:"CCTV Mgr",    x:0.75,y:0.76,  state:"clean"    },
    ];
    const edges = [
      ["GW","F1"],["GW","F2"],["GW","F3"],["GW","F4"],
      ["F2","SR"],["F3","SR"],["SR","DB"],["SR","WS"],["F2","AP"],["F3","CM"],
    ];

    let rafId;
    const draw = () => {
      const t = Date.now() / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(2,8,20,0.95)";
      ctx.fillRect(0, 0, W, H);

      const stateColor = { clean:"#00f5ff", infected:"#ffaa22", critical:"#ff2255" };

      // Edges
      edges.forEach(([a, b]) => {
        const na = nodes.find(n => n.id === a);
        const nb = nodes.find(n => n.id === b);
        const isHot = na.state !== "clean" || nb.state !== "clean";
        ctx.strokeStyle = isHot ? `rgba(255,60,0,${0.4 + Math.sin(t*4)*0.2})` : "rgba(0,245,255,0.14)";
        ctx.lineWidth = isHot ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(na.x * W, na.y * H);
        ctx.lineTo(nb.x * W, nb.y * H);
        ctx.stroke();

        // Packet traveling along hot edge
        if (isHot && active) {
          const frac = ((t * 0.8 + a.charCodeAt(0) * 0.1) % 1);
          const px = na.x*W + (nb.x-na.x)*W*frac;
          const py = na.y*H + (nb.y-na.y)*H*frac;
          ctx.fillStyle = "rgba(255,80,0,0.85)";
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI*2);
          ctx.fill();
        }
      });

      // Nodes
      nodes.forEach(n => {
        const nx = n.x * W, ny = n.y * H;
        const col = stateColor[n.state];
        const pulse = n.state !== "clean"
          ? 0.55 + 0.35 * Math.abs(Math.sin(t * 3.8 + nx))
          : 0.35;

        // Glow
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, 16);
        g.addColorStop(0, `${col}${Math.round(pulse*60).toString(16).padStart(2,"0")}`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, 16, 0, Math.PI * 2);
        ctx.fill();

        // Node circle
        ctx.fillStyle = `rgba(2,8,22,0.9)`;
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        ctx.stroke();

        // Label
        ctx.fillStyle = col;
        ctx.font = "7px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText(n.label, nx, ny + 20);
        ctx.fillText(n.state.toUpperCase(), nx, ny + 29);
      });

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <canvas ref={canvasRef} width={380} height={260}
      style={{ width:"100%", borderRadius:6, display:"block" }} />
  );
}

// ─── Simulation status card ────────────────────────────────────────────────────
function StatCard({ label, value, sub, color }) {
  return (
    <div style={{
      padding:"10px 12px", borderRadius:8,
      background:`${color}08`, border:`1px solid ${color}22`,
    }}>
      <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
        color:`${color}88`, letterSpacing:"0.14em", marginBottom:4 }}>{label}</div>
      <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:18, fontWeight:700,
        color, textShadow:`0 0 10px ${color}55`, lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:"8px", color:`${color}66`, marginTop:3 }}>{sub}</div>}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function EmergencyPage() {
  const [simType,   setSimType]   = useState("fire");    // "fire"|"cyber"|"power"|"evac"
  const [running,   setRunning]   = useState(false);
  const [floor,     setFloor]     = useState(3);
  const [grid,      setGrid]      = useState(() => makeGrid(FLOOR_RISK[3]));
  const [tick,      setTick]      = useState(0);
  const [evacuees,  setEvacuees]  = useState([]);
  const [showRoutes,setShowRoutes]= useState(true);
  const [log,       setLog]       = useState([
    { t:"09:41:02", msg:"System armed. All sensors nominal.", col:"#00f5ff" },
    { t:"09:41:00", msg:"Emergency simulation engine v3.1 online.", col:"#22ff88" },
  ]);

  const timerRef = useRef();

  const addLog = useCallback((msg, col = "#ffaa22") => {
    const t = new Date().toLocaleTimeString("en-US",{hour12:false});
    setLog(prev => [{ t, msg, col }, ...prev].slice(0, 40));
  }, []);

  const burningCount = grid.flat().filter(c => c.state === "burning").length;
  const burntCount   = grid.flat().filter(c => c.state === "burnt").length;
  const spreadPct    = Math.round((burningCount + burntCount) / (GRID_W * GRID_H) * 100);

  // Spawn evacuees on start
  const spawnEvacuees = useCallback((f) => {
    const occ = FLOOR_OCC[f] || 10;
    setEvacuees(Array.from({ length: occ }, (_, i) => ({
      id: i,
      x: 2 + Math.random() * (GRID_W - 4),
      y: 2 + Math.random() * (GRID_H - 4),
      panic: Math.random() > 0.6,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.08 + Math.random() * 0.12),
    })));
  }, []);

  // Simulation tick
  useEffect(() => {
    if (!running) return;

    if (simType === "fire") {
      timerRef.current = setInterval(() => {
        setGrid(g => tickGrid(g));
        setTick(t => t + 1);
        setEvacuees(ev => ev.map(e => {
          // Move toward nearest exit
          const tx = e.x < GRID_W / 2 ? 0 : GRID_W;
          const ty = e.y < GRID_H / 2 ? 0 : GRID_H;
          const dx = tx - e.x, dy = ty - e.y;
          const len = Math.sqrt(dx*dx + dy*dy) + 0.001;
          const spd = e.panic ? 0.35 : 0.18;
          return {
            ...e,
            x: Math.max(0, Math.min(GRID_W, e.x + (dx/len)*spd + (Math.random()-0.5)*0.1)),
            y: Math.max(0, Math.min(GRID_H, e.y + (dy/len)*spd + (Math.random()-0.5)*0.1)),
          };
        }));
      }, 280);

      // Log messages at intervals
      const logT = setInterval(() => {
        const msgs = [
          ["Smoke detected in stairwell B.", "#ffaa22"],
          ["Sprinkler zone 3 activated.", "#00f5ff"],
          ["Evacuation alert broadcast.", "#ffaa22"],
          ["HVAC dampers closed to prevent spread.", "#00f5ff"],
          ["Emergency services notified.", "#ff2255"],
          ["Personnel evacuating via Route Alpha.", "#22ff88"],
        ];
        const m = msgs[Math.floor(Math.random() * msgs.length)];
        addLog(m[0], m[1]);
      }, 3500);

      return () => { clearInterval(timerRef.current); clearInterval(logT); };
    }

    if (simType === "cyber") {
      const logT = setInterval(() => {
        const msgs = [
          ["Intrusion attempt detected on Floor 2 switch.", "#ff2255"],
          ["Lateral movement: Floor 2 → Server Room.", "#ff2255"],
          ["Credential dump attempted on DB server.", "#ffaa22"],
          ["Firewall rule triggered: blocking 192.168.3.45.", "#00f5ff"],
          ["IDS signature match: CVE-2024-3914.", "#ffaa22"],
          ["Floor 3 CCTV feed tampered.", "#ff2255"],
        ];
        const m = msgs[Math.floor(Math.random() * msgs.length)];
        addLog(m[0], m[1]);
      }, 2800);
      return () => clearInterval(logT);
    }

    if (simType === "power") {
      const logT = setInterval(() => {
        const msgs = [
          ["UPS switchover complete — Floor 3.", "#00f5ff"],
          ["Generator online: 82% load.", "#22ff88"],
          ["Non-critical loads shed: HVAC zones 2,4.", "#ffaa22"],
          ["Battery backup estimate: 4h 12m.", "#00f5ff"],
          ["Grid restore attempt failed — utility fault.", "#ff2255"],
          ["Server room PDU B on battery.", "#ffaa22"],
        ];
        const m = msgs[Math.floor(Math.random() * msgs.length)];
        addLog(m[0], m[1]);
      }, 3000);
      return () => clearInterval(logT);
    }
  }, [running, simType, addLog]);

  const handleStart = () => {
    setGrid(makeGrid(FLOOR_RISK[floor]));
    spawnEvacuees(floor);
    setTick(0);
    setRunning(true);
    addLog(`▶ ${simType.toUpperCase()} simulation started — Floor ${floor}`, "#ff2255");
  };

  const handleStop = () => {
    setRunning(false);
    clearInterval(timerRef.current);
    addLog("■ Simulation stopped.", "#3a6278");
  };

  const handleReset = () => {
    handleStop();
    setGrid(makeGrid(FLOOR_RISK[floor]));
    setEvacuees([]);
    setTick(0);
    addLog("↺ Simulation reset.", "#3a6278");
  };

  return (
    <div style={{ padding:"18px 20px", height:"100%", overflowY:"auto",
      fontFamily:"'Exo 2',sans-serif", color:"#a0c8e0" }}>

      {/* Header */}
      <div style={{ marginBottom:14 }}>
        <h1 style={{ fontFamily:"'Orbitron',sans-serif", fontSize:15, fontWeight:700,
          color:"#ff2255", letterSpacing:"0.12em", margin:0 }}>
          EMERGENCY SIMULATION ENGINE
        </h1>
        <p style={{ fontSize:10, color:"#2a4a5e", marginTop:3, letterSpacing:"0.08em" }}>
          AI-POWERED INCIDENT MODELLING · EVACUATION OPTIMIZATION · THREAT ANALYSIS
        </p>
      </div>

      {/* Controls bar */}
      <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
        {/* Sim type buttons */}
        {[
          { id:"fire",  label:"🔥 FIRE",       col:"#ff4422" },
          { id:"cyber", label:"⚡ CYBER",       col:"#ffaa22" },
          { id:"power", label:"🔋 POWER OUT",   col:"#8b5cf6" },
          { id:"evac",  label:"🚨 EVAC DRILL",  col:"#22ff88" },
        ].map(s => (
          <button key={s.id} type="button"
            onClick={() => { if (!running) setSimType(s.id); }}
            style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px", letterSpacing:"0.1em",
              padding:"6px 12px", borderRadius:7, cursor: running ? "not-allowed" : "pointer",
              border:`1px solid ${simType===s.id ? s.col+"88" : "rgba(255,255,255,0.08)"}`,
              background: simType===s.id ? `${s.col}14` : "transparent",
              color: simType===s.id ? s.col : "#2a4a5e",
              opacity: running && simType!==s.id ? 0.4 : 1,
              transition:"all 0.18s",
            }}
          >{s.label}</button>
        ))}

        <div style={{ display:"flex", alignItems:"center", gap:6, marginLeft:8 }}>
          <span style={{ fontSize:"9px", color:"#2a4a5e", fontFamily:"'Orbitron',sans-serif" }}>FLOOR</span>
          {FLOORS.map(f => (
            <button key={f} type="button"
              onClick={() => { if (!running) setFloor(f); }}
              style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:"9px",
                padding:"4px 8px", borderRadius:5, cursor: running ? "not-allowed" : "pointer",
                border: floor===f ? "1px solid rgba(255,34,85,0.6)" : "1px solid rgba(255,255,255,0.08)",
                background: floor===f ? "rgba(255,34,85,0.12)" : "transparent",
                color: floor===f ? "#ff2255" : "#2a4a5e",
              }}
            >F{f}</button>
          ))}
        </div>

        <div style={{ marginLeft:"auto", display:"flex", gap:6 }}>
          {!running ? (
            <button type="button" onClick={handleStart} style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.1em",
              padding:"7px 16px", borderRadius:7, cursor:"pointer",
              border:"1px solid rgba(255,34,85,0.55)", background:"rgba(255,34,85,0.12)",
              color:"#ff2255", boxShadow:"0 0 14px rgba(255,34,85,0.18)",
            }}>▶ SIMULATE</button>
          ) : (
            <button type="button" onClick={handleStop} style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.1em",
              padding:"7px 16px", borderRadius:7, cursor:"pointer",
              border:"1px solid rgba(255,170,34,0.55)", background:"rgba(255,170,34,0.12)",
              color:"#ffaa22",
            }}>■ STOP</button>
          )}
          <button type="button" onClick={handleReset} style={{
            fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.1em",
            padding:"7px 12px", borderRadius:7, cursor:"pointer",
            border:"1px solid rgba(0,245,255,0.2)", background:"rgba(0,245,255,0.04)",
            color:"rgba(0,245,255,0.45)",
          }}>↺ RESET</button>
          {simType === "fire" && (
            <button type="button" onClick={() => setShowRoutes(r => !r)} style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"9px", letterSpacing:"0.1em",
              padding:"7px 12px", borderRadius:7, cursor:"pointer",
              border: showRoutes ? "1px solid rgba(255,238,0,0.45)" : "1px solid rgba(255,255,255,0.08)",
              background: showRoutes ? "rgba(255,238,0,0.08)" : "transparent",
              color: showRoutes ? "#ffee00" : "#2a4a5e",
            }}>⚡ ROUTES</button>
          )}
        </div>
      </div>

      {/* KPI row */}
      {simType === "fire" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
          <StatCard label="SPREAD" value={`${spreadPct}%`} sub="of floor area" color="#ff4422" />
          <StatCard label="BURNING" value={burningCount} sub="cells active" color="#ff8800" />
          <StatCard label="EVACUATING" value={evacuees.length} sub={`Floor ${floor} occupants`} color="#ffee00" />
          <StatCard label="RISK INDEX" value={`${Math.round(FLOOR_RISK[floor]*100)}%`} sub={`Floor ${floor}`} color={FLOOR_RISK[floor]>0.6?"#ff2255":"#ffaa22"} />
        </div>
      )}
      {simType === "cyber" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
          <StatCard label="THREAT LEVEL" value="HIGH" sub="APT detected" color="#ff2255" />
          <StatCard label="INFECTED NODES" value={running?"4":"0"} sub="of 10 monitored" color="#ffaa22" />
          <StatCard label="KILL CHAIN" value="LATERAL" sub="movement phase" color="#8b5cf6" />
          <StatCard label="DWELL TIME" value={running?`${tick}s`:"0s"} sub="estimated" color="#00f5ff" />
        </div>
      )}
      {simType === "power" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
          <StatCard label="GRID STATUS" value="FAULT" sub="utility outage" color="#ff2255" />
          <StatCard label="UPS REMAIN" value={running?"4h 12m":"—"} sub="at current load" color="#ffaa22" />
          <StatCard label="GENERATOR" value={running?"82%":"OFF"} sub="load" color="#22ff88" />
          <StatCard label="CRITICAL SYS" value="ONLINE" sub="server + security" color="#00f5ff" />
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 360px", gap:14, alignItems:"start" }}>
        {/* Main visualization */}
        <div style={{ background:"rgba(0,8,22,0.7)", border:"1px solid rgba(255,34,85,0.14)",
          borderRadius:8, padding:"10px 10px 6px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
              color:"rgba(255,34,85,0.55)", letterSpacing:"0.18em" }}>
              {simType === "fire" ? `FIRE PROPAGATION · FLOOR ${floor}`
               : simType === "cyber" ? "NETWORK THREAT MAP"
               : "SYSTEM STATUS MAP"}
            </span>
            {running && (
              <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
                color:"#ff2255", letterSpacing:"0.1em",
                animation:"pulse-text 1s infinite" }}>
                ● LIVE SIM — T+{tick}s
              </span>
            )}
          </div>

          {simType === "fire" || simType === "evac" ? (
            <FireCanvas grid={grid} evacuees={evacuees} showRoutes={showRoutes} />
          ) : (
            <ThreatNetCanvas active={running} />
          )}

          {/* Floor risk bar */}
          {simType === "fire" && (
            <div style={{ marginTop:8, display:"flex", gap:6 }}>
              {FLOORS.map(f => {
                const risk = FLOOR_RISK[f];
                const col  = risk > 0.6 ? "#ff2255" : risk > 0.35 ? "#ffaa22" : "#00f5ff";
                return (
                  <div key={f} style={{ flex:1, textAlign:"center" }}>
                    <div style={{ height:36, borderRadius:4, background:"rgba(255,255,255,0.04)",
                      display:"flex", alignItems:"flex-end", overflow:"hidden" }}>
                      <div style={{ width:"100%", height:`${risk*100}%`,
                        background:`linear-gradient(0deg,${col},${col}66)`, borderRadius:4,
                        transition:"height 0.4s" }} />
                    </div>
                    <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"7px",
                      color:col, marginTop:3 }}>F{f}</div>
                    <div style={{ fontSize:"7px", color:`${col}88`, fontFamily:"monospace" }}>
                      {Math.round(risk*100)}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Event log */}
        <div style={{ background:"rgba(0,8,22,0.7)", border:"1px solid rgba(0,245,255,0.1)",
          borderRadius:8, padding:"10px 12px" }}>
          <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
            color:"rgba(0,245,255,0.38)", letterSpacing:"0.18em", marginBottom:10 }}>
            EVENT LOG
          </p>
          <div style={{ maxHeight:340, overflowY:"auto", display:"flex", flexDirection:"column", gap:4 }}>
            {log.map((entry, i) => (
              <AnimatePresence key={i}>
                <motion.div
                  initial={{ opacity:0, x:8 }} animate={{ opacity:1, x:0 }}
                  style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                  <span style={{ fontFamily:"monospace", fontSize:"8px",
                    color:"#2a4a5e", flexShrink:0, paddingTop:1 }}>{entry.t}</span>
                  <span style={{ fontSize:"9px", color:entry.col, lineHeight:1.4 }}>{entry.msg}</span>
                </motion.div>
              </AnimatePresence>
            ))}
          </div>

          {/* AI recommendation */}
          {running && (
            <div style={{ marginTop:10, padding:"10px 12px", borderRadius:8,
              background:"rgba(0,245,255,0.05)", border:"1px solid rgba(0,245,255,0.15)" }}>
              <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
                color:"rgba(0,245,255,0.5)", letterSpacing:"0.12em", marginBottom:6 }}>
                AI RECOMMENDATION
              </div>
              <div style={{ fontSize:"9.5px", color:"#a0c8e0", lineHeight:1.55 }}>
                {simType === "fire"
                  ? `Floor ${floor} fire spread at ${spreadPct}%. Recommend immediate evacuation via North and East exits. Seal stairwell B dampers. Dispatch units to sector ${burningCount > 20 ? "3A and 3B" : "3A"}.`
                  : simType === "cyber"
                  ? "Isolate Floor 2 and 3 switches immediately. Revoke credentials for accounts active since 02:00. Deploy honeypot on DB segment. Engage incident response team."
                  : "Shed HVAC zones 2 and 4. Prioritize server room and security systems on UPS. Estimated safe runtime: 4h 12m. Notify utility provider of extended outage."}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse-text {
          0%,100% { opacity:1; }
          50%      { opacity:0.35; }
        }
      `}</style>
    </div>
  );
}
