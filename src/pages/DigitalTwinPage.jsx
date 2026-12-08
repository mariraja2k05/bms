import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import HologramTwin from "../components/HologramTwin";

// ─── Floor data ───────────────────────────────────────────────────────────────
const FLOOR_DATA = {
  1: { status:"normal",   faults:1, power:12.4,  occ:24, fire:0.40 },
  2: { status:"warning",  faults:2, power:31.4,  occ:31, fire:0.15 },
  3: { status:"critical", faults:3, power:82.3,  occ:18, fire:0.88 },
  4: { status:"warning",  faults:1, power:21.3,  occ:12, fire:0.20 },
  5: { status:"warning",  faults:2, power:62.1,  occ:8,  fire:0.62 },
};

const floorStates = Object.fromEntries(Object.entries(FLOOR_DATA).map(([f, d]) => [f, d.status]));

const STATUS_COL = { normal:"#00f5ff", warning:"#ffaa22", critical:"#ff2255" };

// ─── Mode configuration ───────────────────────────────────────────────────────
const MODES = [
  { id:"overview",  label:"OVERVIEW",  color:"#00f5ff" },
  { id:"hvac",      label:"HVAC",      color:"#22aaff" },
  { id:"power",     label:"POWER",     color:"#ffaa22" },
  { id:"network",   label:"NETWORK",   color:"#8b5cf6" },
  { id:"security",  label:"SECURITY",  color:"#ff2255" },
  { id:"fire",      label:"FIRE SFY",  color:"#ff6600" },
];

// ─── Right panel metrics per mode ─────────────────────────────────────────────
const MODE_METRICS = {
  overview: [
    { label:"Total Floors",  value:"5",       unit:"" },
    { label:"Alerts",        value:"8",       unit:"active" },
    { label:"Occupancy",     value:"93",      unit:"people" },
    { label:"Uptime",        value:"99.8",    unit:"%" },
  ],
  hvac: [
    { label:"Avg Temp",      value:"26.2",    unit:"°C" },
    { label:"Hottest Floor", value:"F3 35°C", unit:"" },
    { label:"Air Quality",   value:"Good",    unit:"" },
    { label:"Duct Flow",     value:"92",      unit:"%" },
  ],
  power: [
    { label:"Total Load",    value:"209.5",   unit:"kW" },
    { label:"Peak Floor",    value:"F3",      unit:"82.3kW" },
    { label:"Grid Status",   value:"Stable",  unit:"" },
    { label:"Efficiency",    value:"88",      unit:"%" },
  ],
  network: [
    { label:"Nodes Online",  value:"142",     unit:"/ 148" },
    { label:"Throughput",    value:"4.8",     unit:"Gbps" },
    { label:"Latency",       value:"2.1",     unit:"ms" },
    { label:"Packets Lost",  value:"0.003",   unit:"%" },
  ],
  security: [
    { label:"Cameras",       value:"14",      unit:"/ 15" },
    { label:"Alerts Today",  value:"3",       unit:"" },
    { label:"Access Logs",   value:"284",     unit:"events" },
    { label:"Threats",       value:"None",    unit:"" },
  ],
  fire: [
    { label:"High Risk",     value:"F3",      unit:"88%" },
    { label:"Sprinklers",    value:"All OK",  unit:"" },
    { label:"Exits Clear",   value:"Yes",     unit:"" },
    { label:"Last Drill",    value:"14d",     unit:"ago" },
  ],
};

// ─── AI knowledge base ────────────────────────────────────────────────────────
const AI_RESPONSES = [
  { match:["hvac","temp","heat","cool","duct","air","ventilation"], mode:"hvac",
    text:"HVAC analysis complete. Floor 3 critical — 35°C exceeds safe threshold by 7°C. Recommending emergency duct purge on sector 3A and load redistribution to backup cooling unit. Predicted failure window: 18–36h without intervention." },
  { match:["power","energy","electric","kw","load","breaker","voltage"], mode:"power",
    text:"Power grid scan complete. Floor 3 drawing 82.3kW — 64% above nominal. Breaker trip risk elevated to CRITICAL. Advising immediate load shedding on research lab cluster. Total building draw: 209.5kW." },
  { match:["network","wifi","packet","bandwidth","latency","node","internet"], mode:"network",
    text:"Network topology nominal. 6 nodes offline on Floor 2 east wing — likely hardware failure post-restart. Rerouting traffic via backbone redundancy path. ETA: 4 minutes. Current throughput: 4.8 Gbps." },
  { match:["security","camera","cctv","access","threat","intrusion","surveillance"], mode:"security",
    text:"Security sweep initiated. CAM-002 reporting anomaly — unidentified personnel in restricted zone B. AI confidence: 87%. Flagging for human review. 14 cameras online, 1 offline. All exits secured." },
  { match:["fire","risk","smoke","sprinkler","evac","evacuation","emergency"], mode:"fire",
    text:"Fire risk assessment complete. Floor 3 at 88% risk index — highest in building. Sprinkler system armed and ready. Evacuation route Alpha is optimal — exit via North stairwell. Recommend immediate occupant briefing." },
  { match:["floor","status","overview","building","summary","report"], mode:"overview",
    text:"Building status report: 3 active critical events across 5 floors. Floor 3 has correlated HVAC + Power + Fire anomalies — possible cascading failure risk. 93 occupants across all floors. Recommend unified incident response." },
  { match:["employee","staff","people","hr","workforce","occupancy","person"], mode:"overview",
    text:"Workforce intelligence: 14 employees currently active, 3 in overtime status on Floor 3. Face ID logs show 284 access events today. No unauthorized access detected. Productivity index: 88%." },
  { match:["predict","forecast","failure","maintenance","warn","risk"], mode:"overview",
    text:"Predictive AI scan complete. Top risks: HVAC unit B (Floor 5) — 74% failure probability in 48h. Server Room cooling (Floor 3) — overload sustained for 6h. Recommend preventive maintenance dispatch." },
  { match:["navigate","go to","show me","take me","enter","walk"], mode:"overview",
    text:"Navigation mode: Click any floor number in the Floor Status panel to enter first-person view. Use WASD keys to walk through rooms. Press ESC or the EXIT button to return to overview." },
  { match:["drone","aerial","top","above","sky","bird"], mode:"overview",
    text:"Switching to drone surveillance mode. Camera altitude: 11.5m. The building will auto-orbit at 1.4x speed. You can drag to orbit manually. Click the DRONE button again to return to ground view." },
];

const TICKER_ITEMS = [
  "⚡ Floor 3 power load at 82.3kW — breaker trip risk elevated",
  "🌡 HVAC anomaly: Floor 3 temp 35°C — cooling failure detected",
  "📡 Network node recovery in progress — Floor 2 east wing",
  "🔴 CAM-002 offline — Security Hub Floor 1",
  "🔥 Fire risk index elevated on Floor 3 — 88%",
  "✅ Floor 4 systems nominal — maintenance cycle complete",
  "⚠ Filter replacement overdue — HVAC Central Floor 5 (78% worn)",
  "🛡 Access control audit passed — 284 events logged today",
  "👥 Overtime alert: 3 employees past 9h threshold — Floor 3",
  "🤖 AI prediction: HVAC unit B failure probability 74% within 48h",
  "🌐 VPN tunnel anomaly detected — Floor 2 workstation cluster",
  "🔋 UPS self-test passed on all 5 floors — next test in 30 days",
];

function getAIResponse(input) {
  const lower = input.toLowerCase();
  for (const r of AI_RESPONSES) {
    if (r.match.some(k => lower.includes(k))) return r;
  }
  return {
    mode: null,
    text: "Running diagnostics… All primary systems are being monitored. Ask me about HVAC, Power, Network, Security, or Fire Safety for detailed analysis.",
  };
}

// ─── Ticker ───────────────────────────────────────────────────────────────────
function Ticker() {
  const trackRef = useRef();
  const [paused, setPaused] = useState(false);
  const text = TICKER_ITEMS.join("    ·    ");

  return (
    <div
      style={{
        position:"absolute", bottom:0, left:0, right:0, height:28,
        background:"rgba(0,8,20,0.92)", borderTop:"1px solid rgba(0,245,255,0.12)",
        overflow:"hidden", display:"flex", alignItems:"center",
        fontFamily:"'Orbitron',sans-serif", fontSize:"9px",
        color:"rgba(0,245,255,0.55)", letterSpacing:"0.06em",
        zIndex:20,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div style={{
        padding:"0 10px", color:"#ff2255", fontSize:"8px", letterSpacing:"0.14em",
        flexShrink:0, borderRight:"1px solid rgba(255,34,85,0.3)", marginRight:10, whiteSpace:"nowrap",
      }}>AI FEED</div>
      <div style={{ flex:1, overflow:"hidden" }}>
        <div ref={trackRef} style={{
          display:"inline-block", whiteSpace:"nowrap",
          animation: paused ? "none" : "ticker-scroll 38s linear infinite",
        }}>
          {text}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{text}
        </div>
      </div>
    </div>
  );
}

// ─── Left panel: floor list ───────────────────────────────────────────────────
function FloorPanel({ selectedFloor, onSelectFloor, overlayMode }) {
  return (
    <motion.div
      initial={{ x:-60, opacity:0 }}
      animate={{ x:0, opacity:1 }}
      transition={{ duration:0.45, ease:"easeOut" }}
      style={{
        position:"absolute", left:12, top:52, bottom:38, width:170,
        background:"rgba(2,8,22,0.88)", border:"1px solid rgba(0,245,255,0.14)",
        borderRadius:10, padding:"10px 8px", zIndex:15, overflow:"auto",
        backdropFilter:"blur(8px)",
      }}
    >
      <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
        color:"rgba(0,245,255,0.4)", letterSpacing:"0.2em", marginBottom:8, paddingLeft:4 }}>
        FLOOR STATUS
      </p>
      {[5,4,3,2,1].map(f => {
        const d = FLOOR_DATA[f];
        const col = STATUS_COL[d.status];
        const isActive = selectedFloor === f;
        const modeCol = MODES.find(m => m.id === overlayMode)?.color || "#00f5ff";
        const metricVal = overlayMode === "hvac" ? `${[22,23,35,22,29][f-1]}°C`
          : overlayMode === "power" ? `${d.power}kW`
          : overlayMode === "fire" ? `${Math.round(d.fire*100)}%`
          : overlayMode === "network" ? `${[98,94,100,100,96][f-1]}%`
          : overlayMode === "security" ? `${[3,2,1,2,1][f-1]} cams`
          : `${d.occ}p`;
        return (
          <button
            key={f}
            type="button"
            onClick={() => onSelectFloor(f)}
            style={{
              width:"100%", marginBottom:5, padding:"7px 8px", borderRadius:7, cursor:"pointer",
              border:`1px solid ${isActive ? col+"66" : "rgba(0,245,255,0.08)"}`,
              background: isActive ? `${col}0f` : "rgba(0,8,22,0.5)",
              textAlign:"left", transition:"all 0.2s",
            }}
          >
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:3 }}>
              <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"11px",
                fontWeight:700, color: isActive ? col : "#3a6278" }}>
                F{f}
              </span>
              <span style={{ fontSize:"7px", color: col,
                fontFamily:"'Orbitron',sans-serif", letterSpacing:"0.1em" }}>
                {d.status.toUpperCase()}
              </span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:"8px", color: modeCol, fontFamily:"monospace" }}>{metricVal}</span>
              {d.faults > 0 && (
                <span style={{ fontSize:"7px", color:"#ffaa22", fontFamily:"monospace" }}>
                  {d.faults} fault{d.faults>1?"s":""}
                </span>
              )}
            </div>
            {isActive && (
              <div style={{ marginTop:4, height:2, borderRadius:1,
                background:`linear-gradient(90deg, ${col}, transparent)` }} />
            )}
          </button>
        );
      })}
    </motion.div>
  );
}

// ─── Right panel: mode metrics ────────────────────────────────────────────────
function MetricsPanel({ overlayMode }) {
  const metrics = MODE_METRICS[overlayMode] || MODE_METRICS.overview;
  const modeCol = MODES.find(m => m.id === overlayMode)?.color || "#00f5ff";

  return (
    <motion.div
      key={overlayMode}
      initial={{ x:60, opacity:0 }}
      animate={{ x:0, opacity:1 }}
      transition={{ duration:0.38, ease:"easeOut" }}
      style={{
        position:"absolute", right:12, top:52, bottom:38, width:158,
        background:"rgba(2,8,22,0.88)", border:`1px solid ${modeCol}22`,
        borderRadius:10, padding:"10px 8px", zIndex:15, overflow:"auto",
        backdropFilter:"blur(8px)",
      }}
    >
      <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
        color:`${modeCol}88`, letterSpacing:"0.2em", marginBottom:10, paddingLeft:4 }}>
        {overlayMode.toUpperCase()} METRICS
      </p>
      {metrics.map((m, i) => (
        <div key={i} style={{
          marginBottom:10, padding:"7px 8px", borderRadius:7,
          background:`${modeCol}07`, border:`1px solid ${modeCol}18`,
        }}>
          <p style={{ fontSize:"8px", color:"#3a6278", fontFamily:"'Orbitron',sans-serif",
            letterSpacing:"0.08em", marginBottom:3 }}>{m.label}</p>
          <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
            <span style={{ fontSize:"15px", fontWeight:700, color:modeCol,
              fontFamily:"'Orbitron',sans-serif",
              textShadow:`0 0 12px ${modeCol}66` }}>{m.value}</span>
            {m.unit && <span style={{ fontSize:"8px", color:`${modeCol}88`,
              fontFamily:"monospace" }}>{m.unit}</span>}
          </div>
        </div>
      ))}
    </motion.div>
  );
}

// ─── Top mode bar ─────────────────────────────────────────────────────────────
function ModeBar({ overlayMode, setOverlayMode }) {
  return (
    <div style={{
      position:"absolute", top:10, left:"50%", transform:"translateX(-50%)",
      display:"flex", gap:5, zIndex:20,
      background:"rgba(2,8,22,0.88)", borderRadius:10, padding:"5px 8px",
      border:"1px solid rgba(0,245,255,0.12)", backdropFilter:"blur(10px)",
    }}>
      {MODES.map(m => {
        const active = overlayMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => setOverlayMode(m.id)}
            style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px", letterSpacing:"0.1em",
              padding:"5px 11px", borderRadius:7, cursor:"pointer", transition:"all 0.2s",
              border:`1px solid ${active ? m.color+"88" : "rgba(0,245,255,0.1)"}`,
              background: active ? `${m.color}18` : "transparent",
              color: active ? m.color : "#2a4a5e",
              boxShadow: active ? `0 0 12px ${m.color}33` : "none",
            }}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── AI Assistant ─────────────────────────────────────────────────────────────
const QUICK_CMDS = [
  "HVAC Status", "Power Analysis", "Security Sweep",
  "Fire Risk", "Building Summary", "Predict Failures",
  "Employee Report", "Navigate Floor 3", "Drone View",
];

function AIAssistant({ open, onClose, onSwitchMode }) {
  const [messages, setMessages] = useState([
    { role:"ai", text:"NEXUS AI online. I monitor all building systems in real time. Ask me about HVAC, Power, Network, Security, or Fire Safety." }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, typing]);

  const sendMessage = (text) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role:"user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const resp = getAIResponse(text);
      setTyping(false);
      setMessages(prev => [...prev, { role:"ai", text: resp.text }]);
      if (resp.mode) onSwitchMode(resp.mode);
    }, 900 + Math.random() * 600);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity:0, y:30, scale:0.94 }}
          animate={{ opacity:1, y:0, scale:1 }}
          exit={{ opacity:0, y:30, scale:0.94 }}
          transition={{ duration:0.3 }}
          style={{
            position:"absolute", right:12, bottom:40, width:310, height:400,
            background:"rgba(2,6,18,0.97)", border:"1px solid rgba(0,245,255,0.22)",
            borderRadius:12, zIndex:30, display:"flex", flexDirection:"column",
            backdropFilter:"blur(14px)",
            boxShadow:"0 0 40px rgba(0,245,255,0.12)",
          }}
        >
          {/* Header */}
          <div style={{ padding:"10px 14px", borderBottom:"1px solid rgba(0,245,255,0.12)",
            display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:"#00f5ff",
                boxShadow:"0 0 8px #00f5ff", animation:"pulse 2s infinite" }} />
              <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"10px",
                color:"#00f5ff", letterSpacing:"0.12em" }}>NEXUS AI</span>
            </div>
            <button type="button" onClick={onClose} style={{
              background:"none", border:"none", color:"#3a6278", fontSize:16, cursor:"pointer",
              lineHeight:1, padding:"0 2px",
            }}>×</button>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"10px 12px", display:"flex",
            flexDirection:"column", gap:8 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display:"flex", justifyContent: msg.role==="user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth:"85%", padding:"7px 10px", borderRadius:8, fontSize:"10px",
                  fontFamily:"'Exo 2',sans-serif", lineHeight:1.5,
                  background: msg.role==="ai" ? "rgba(0,245,255,0.07)" : "rgba(139,92,246,0.15)",
                  border: msg.role==="ai" ? "1px solid rgba(0,245,255,0.18)" : "1px solid rgba(139,92,246,0.3)",
                  color: msg.role==="ai" ? "#a0d8ef" : "#c4b5fd",
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display:"flex" }}>
                <div style={{ padding:"7px 12px", borderRadius:8,
                  background:"rgba(0,245,255,0.07)", border:"1px solid rgba(0,245,255,0.18)" }}>
                  <span style={{ color:"#00f5ff", fontSize:16, letterSpacing:4 }}>···</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick commands */}
          <div style={{ padding:"6px 10px", display:"flex", gap:4, flexWrap:"wrap",
            borderTop:"1px solid rgba(0,245,255,0.08)" }}>
            {QUICK_CMDS.map(cmd => (
              <button key={cmd} type="button" onClick={() => sendMessage(cmd)} style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:"7px", letterSpacing:"0.08em",
                padding:"3px 7px", borderRadius:5, cursor:"pointer",
                border:"1px solid rgba(0,245,255,0.2)", background:"rgba(0,245,255,0.06)",
                color:"rgba(0,245,255,0.6)", transition:"all 0.15s",
              }}>
                {cmd}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding:"8px 10px", borderTop:"1px solid rgba(0,245,255,0.1)",
            display:"flex", gap:6 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==="Enter" && sendMessage(input)}
              placeholder="Ask NEXUS AI..."
              style={{
                flex:1, background:"rgba(0,245,255,0.05)", border:"1px solid rgba(0,245,255,0.18)",
                borderRadius:7, padding:"6px 10px", color:"#a0d8ef", fontSize:"10px",
                fontFamily:"'Exo 2',sans-serif", outline:"none",
              }}
            />
            <button type="button" onClick={() => sendMessage(input)} style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"8px", padding:"6px 10px",
              borderRadius:7, cursor:"pointer", border:"1px solid rgba(0,245,255,0.3)",
              background:"rgba(0,245,255,0.12)", color:"#00f5ff", letterSpacing:"0.08em",
            }}>
              SEND
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Timeline Replay Scrubber ─────────────────────────────────────────────────
const TIMELINE_EVENTS = [
  { time:"06:00", label:"Building opens", type:"normal" },
  { time:"07:30", label:"Dr. Priya early access — R&D Lab", type:"normal" },
  { time:"08:00", label:"Occupancy ramp-up begins", type:"normal" },
  { time:"08:45", label:"HVAC anomaly detected — Floor 3", type:"warning" },
  { time:"09:10", label:"Power surge — research cluster", type:"critical" },
  { time:"09:18", label:"⚠ EMP-019: restricted zone access", type:"critical" },
  { time:"09:41", label:"CAM-002 offline — Security Hub", type:"warning" },
  { time:"10:05", label:"Fire risk index crossed 80%", type:"critical" },
  { time:"10:30", label:"Maintenance team dispatched", type:"normal" },
  { time:"NOW",   label:"Current — Live monitoring", type:"normal" },
];

function TimelineScrubber({ onSeek }) {
  const [pos, setPos] = useState(9); // index into TIMELINE_EVENTS
  const isLive = pos === TIMELINE_EVENTS.length - 1;

  const handleChange = (e) => {
    const idx = Number(e.target.value);
    setPos(idx);
    onSeek(TIMELINE_EVENTS[idx]);
  };

  const ev = TIMELINE_EVENTS[pos];
  const evCol = ev.type === "critical" ? "#ff2255" : ev.type === "warning" ? "#ffaa22" : "#22ff88";

  return (
    <div style={{
      position:"absolute", bottom:30, left:"50%", transform:"translateX(-50%)",
      width:520, background:"rgba(2,6,18,0.92)", border:"1px solid rgba(0,245,255,0.14)",
      borderRadius:10, padding:"8px 14px", zIndex:22, backdropFilter:"blur(10px)",
    }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:5 }}>
        <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
          color:"rgba(0,245,255,0.4)", letterSpacing:"0.16em" }}>
          TIMELINE REPLAY
        </span>
        <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"9px",
          color: evCol, letterSpacing:"0.1em",
          textShadow: isLive ? `0 0 10px ${evCol}` : "none" }}>
          {isLive ? "● LIVE" : `⏵ ${ev.time}`}
        </span>
      </div>

      <input
        type="range" min={0} max={TIMELINE_EVENTS.length - 1}
        value={pos} onChange={handleChange}
        style={{ width:"100%", accentColor:"#00f5ff", cursor:"pointer", marginBottom:5 }}
      />

      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
        {TIMELINE_EVENTS.map((e, i) => {
          const c = e.type === "critical" ? "#ff2255" : e.type === "warning" ? "#ffaa22" : "#00f5ff";
          return (
            <div key={i} style={{ width:6, height:6, borderRadius:"50%",
              background: i <= pos ? c : "rgba(255,255,255,0.1)",
              boxShadow: i === pos ? `0 0 6px ${c}` : "none",
              flexShrink:0, transition:"all 0.2s" }} />
          );
        })}
      </div>

      <div style={{ fontFamily:"'Exo 2',sans-serif", fontSize:"9.5px",
        color: evCol, letterSpacing:"0.04em" }}>
        {ev.label}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function DigitalTwinPage() {
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [overlayMode,   setOverlayMode]   = useState("overview");
  const [aiOpen,        setAiOpen]        = useState(false);
  const [showTimeline,  setShowTimeline]  = useState(false);

  return (
    <div style={{
      position:"relative", margin:"-0.75rem", height:"calc(100vh - 1.5rem)",
      overflow:"hidden", background:"#020810",
    }}>
      {/* Hologram fills entire area */}
      <div style={{ position:"absolute", inset:0 }}>
        <HologramTwin
          selectedFloor={selectedFloor}
          onSelectFloor={setSelectedFloor}
          floorStates={floorStates}
          overlayMode={overlayMode}
        />
      </div>

      {/* Top mode bar */}
      <ModeBar overlayMode={overlayMode} setOverlayMode={setOverlayMode} />

      {/* Left: floor status panel */}
      <FloorPanel
        selectedFloor={selectedFloor}
        onSelectFloor={setSelectedFloor}
        overlayMode={overlayMode}
      />

      {/* Right: mode metrics panel */}
      <MetricsPanel overlayMode={overlayMode} />

      {/* Bottom ticker */}
      <Ticker />

      {/* Timeline toggle button */}
      <motion.button
        type="button"
        onClick={() => setShowTimeline(s => !s)}
        whileHover={{ scale:1.06 }} whileTap={{ scale:0.95 }}
        style={{
          position:"absolute", left:186, bottom:46, zIndex:25,
          fontFamily:"'Orbitron',sans-serif", fontSize:"8px", letterSpacing:"0.1em",
          padding:"6px 11px", borderRadius:8, cursor:"pointer",
          border: showTimeline ? "1px solid rgba(139,92,246,0.55)" : "1px solid rgba(0,245,255,0.2)",
          background: showTimeline ? "rgba(139,92,246,0.14)" : "rgba(0,245,255,0.06)",
          color: showTimeline ? "#8b5cf6" : "rgba(0,245,255,0.5)",
          boxShadow: showTimeline ? "0 0 14px rgba(139,92,246,0.25)" : "none",
        }}
      >
        ⏵ TIMELINE
      </motion.button>

      {/* Timeline scrubber */}
      <AnimatePresence>
        {showTimeline && (
          <motion.div
            initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:10 }}
          >
            <TimelineScrubber onSeek={(ev) => {
              if (ev.type === "critical") setOverlayMode("fire");
            }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI orb button */}
      <motion.button
        type="button"
        onClick={() => setAiOpen(o => !o)}
        whileHover={{ scale:1.08 }}
        whileTap={{ scale:0.95 }}
        style={{
          position:"absolute", right:12, bottom:46, width:46, height:46,
          borderRadius:"50%", cursor:"pointer", zIndex:25,
          border:"1px solid rgba(0,245,255,0.45)",
          background:"radial-gradient(circle, rgba(0,245,255,0.22) 0%, rgba(2,8,22,0.95) 70%)",
          boxShadow:"0 0 22px rgba(0,245,255,0.28), 0 0 6px rgba(0,245,255,0.18) inset",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}
      >
        <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"8px",
          color:"#00f5ff", letterSpacing:"0.06em", lineHeight:1.2, textAlign:"center" }}>
          AI
        </span>
      </motion.button>

      {/* AI assistant panel */}
      <AIAssistant
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onSwitchMode={setOverlayMode}
      />

      {/* Ticker scroll keyframe (injected once) */}
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes pulse {
          0%,100% { opacity:1; }
          50%      { opacity:0.35; }
        }
      `}</style>
    </div>
  );
}
