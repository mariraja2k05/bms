import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Grid, Html, OrbitControls } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// ─── Constants ────────────────────────────────────────────────────────────────
const FLOORS  = [1, 2, 3, 4, 5];
const SLAB_H  = 0.055;
const INT_H   = 0.52;
const UNIT_H  = INT_H + SLAB_H;
const B_W     = 3.8;
const B_D     = 2.8;
const BASE_Y  = 0.3;
const EYE_H   = 0.15;   // camera eye height above slab in FPS mode
const WALL_H  = INT_H - 0.01;

function floorBaseY(f) { return BASE_Y + (f - 1) * UNIT_H; }
function floorMidY(f)  { return floorBaseY(f) + SLAB_H + INT_H * 0.5; }

const STATUS_COL = { normal: "#00f5ff", warning: "#ffaa22", critical: "#ff2255" };
const STATUS_EMI = {
  normal:   new THREE.Color(0x00ddee),
  warning:  new THREE.Color(0xff7700),
  critical: new THREE.Color(0xff1133),
};
function sc(s) { return STATUS_COL[s] || STATUS_COL.normal; }
function se(s) { return STATUS_EMI[s]  || STATUS_EMI.normal; }

// ─── Room data ────────────────────────────────────────────────────────────────
const FLOOR_ROOMS = {
  1: [
    { id:"1A", name:"Main Lobby",   status:"normal",   temp:22, power:12.4, fault:null },
    { id:"1B", name:"Security Hub", status:"warning",  temp:24, power:18.2, fault:"Camera 03 offline" },
    { id:"1C", name:"Server Room",  status:"critical", temp:38, power:45.6, fault:"Cooling failure" },
    { id:"1D", name:"Utilities",    status:"normal",   temp:21, power:8.1,  fault:null },
  ],
  2: [
    { id:"2A", name:"Office A",   status:"normal",  temp:23, power:22.1, fault:null },
    { id:"2B", name:"Office B",   status:"normal",  temp:23, power:19.8, fault:null },
    { id:"2C", name:"Meeting Rm", status:"warning", temp:26, power:31.4, fault:"HVAC duct blocked" },
    { id:"2D", name:"Pantry",     status:"normal",  temp:22, power:6.2,  fault:null },
    { id:"2E", name:"Corridor",   status:"normal",  temp:22, power:3.8,  fault:null },
  ],
  3: [
    { id:"3A", name:"Research Lab", status:"critical", temp:35, power:82.3, fault:"Power overload" },
    { id:"3B", name:"Control Room", status:"warning",  temp:27, power:44.1, fault:"Sensor degraded" },
    { id:"3C", name:"Workshop",     status:"normal",   temp:24, power:28.6, fault:null },
  ],
  4: [
    { id:"4A", name:"Executive A", status:"normal",  temp:22, power:14.2, fault:null },
    { id:"4B", name:"Executive B", status:"normal",  temp:22, power:13.8, fault:null },
    { id:"4C", name:"Boardroom",   status:"normal",  temp:23, power:18.5, fault:null },
    { id:"4D", name:"Help Desk",   status:"warning", temp:25, power:21.3, fault:"Fan fault" },
  ],
  5: [
    { id:"5A", name:"HVAC Central", status:"warning",  temp:29, power:62.1, fault:"Filter 78% worn" },
    { id:"5B", name:"Electrical",   status:"critical", temp:33, power:94.5, fault:"Breaker trip risk" },
    { id:"5C", name:"Roof Access",  status:"normal",   temp:28, power:4.2,  fault:null },
  ],
};

// ─── Employee data ────────────────────────────────────────────────────────────
const DEPT_COLORS = {
  Engineering: "#00f5ff",
  Security:    "#ff2255",
  "R&D":       "#8b5cf6",
  Operations:  "#ffaa22",
  Management:  "#22ff88",
  HVAC:        "#00ddaa",
};

const EMPLOYEES = {
  1: [
    { id:"EMP-042", name:"Sarah Chen",      dept:"Engineering", hours:6.7, auth:"L3", status:"active",   x:-0.70, z:-0.30 },
    { id:"EMP-019", name:"James Wu",        dept:"Security",    hours:8.2, auth:"L4", status:"overtime", x: 0.50, z: 0.50 },
    { id:"EMP-088", name:"Mia Rodriguez",   dept:"Operations",  hours:4.1, auth:"L2", status:"active",   x: 0.90, z:-0.50 },
  ],
  2: [
    { id:"EMP-031", name:"Chen Wei",        dept:"Engineering", hours:7.8, auth:"L3", status:"active",   x:-0.50, z: 0.20 },
    { id:"EMP-056", name:"Aisha Patel",     dept:"Management",  hours:5.3, auth:"L4", status:"active",   x: 0.30, z:-0.40 },
    { id:"EMP-077", name:"Tom Hassan",      dept:"Operations",  hours:6.1, auth:"L2", status:"active",   x: 0.80, z: 0.60 },
    { id:"EMP-091", name:"Liu Yang",        dept:"Engineering", hours:7.2, auth:"L3", status:"active",   x:-0.80, z:-0.60 },
  ],
  3: [
    { id:"EMP-007", name:"Dr. Priya Nair",  dept:"R&D",         hours:9.1, auth:"L5", status:"overtime", x:-0.30, z:-0.20 },
    { id:"EMP-014", name:"Alex Kim",        dept:"R&D",         hours:8.8, auth:"L4", status:"overtime", x: 0.60, z: 0.30 },
    { id:"EMP-062", name:"Sam Torres",      dept:"Engineering",  hours:7.5, auth:"L3", status:"active",   x:-0.90, z: 0.50 },
  ],
  4: [
    { id:"EMP-003", name:"Dr. Robert Nash", dept:"Management",  hours:6.8, auth:"L5", status:"active",   x: 0.10, z:-0.10 },
    { id:"EMP-028", name:"Yuki Tanaka",     dept:"Management",  hours:5.9, auth:"L4", status:"active",   x:-0.60, z: 0.40 },
  ],
  5: [
    { id:"EMP-009", name:"Mike Okafor",     dept:"HVAC",        hours:8.4, auth:"L3", status:"active",   x:-0.20, z: 0.20 },
    { id:"EMP-047", name:"Eva Novak",       dept:"Engineering", hours:7.6, auth:"L3", status:"active",   x: 0.50, z:-0.40 },
  ],
};

function getRoomPositions(floorNum) {
  const rooms = FLOOR_ROOMS[floorNum] || [];
  const n = rooms.length;
  const cols = n <= 3 ? n : n === 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const pad  = 0.26;
  const availW = B_W - pad * 2;
  const availD = B_D - pad * 2;
  const cellW  = availW / cols;
  const cellD  = availD / rows;
  return rooms.map((room, i) => ({
    ...room,
    x:  -availW / 2 + (i % cols + 0.5) * cellW,
    z:  -availD / 2 + (Math.floor(i / cols) + 0.5) * cellD,
    rW: cellW * 0.82,
    rD: cellD * 0.82,
  }));
}

// ─── Camera controller (FPS + overview + drone) ───────────────────────────────
function CameraController({ mode, activeFloor, controlsRef, playerPosRef }) {
  const { camera, gl } = useThree();
  const isDragging = useRef(false);
  const last       = useRef({ x: 0, y: 0 });
  const yaw        = useRef(0);
  const pitch      = useRef(-0.04);
  const animating  = useRef(false);
  const animT      = useRef(0);
  const startPos   = useRef(new THREE.Vector3());
  const fpsTarget  = useRef(new THREE.Vector3());
  const keys       = useRef({ w:false, a:false, s:false, d:false, shift:false });

  // Return to overview / drone
  useEffect(() => {
    if (mode !== "overview" && mode !== "drone") return;
    const p = mode === "drone" ? [0, 11.5, 7] : [9, 6, 9];
    camera.position.set(...p);
    camera.rotation.order = "XYZ";
    camera.rotation.set(0, 0, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.5, 0);
      controlsRef.current.update();
    }
  }, [mode, camera, controlsRef]);

  // Enter FPS for a floor
  useEffect(() => {
    if (mode !== "fps" || activeFloor == null) return;
    startPos.current.copy(camera.position);
    const ey = floorBaseY(activeFloor) + SLAB_H + EYE_H;
    fpsTarget.current.set(0, ey, 0);
    animating.current = true;
    animT.current = 0;
    yaw.current   = 0;
    pitch.current = -0.04;
  }, [mode, activeFloor, camera]);

  // Mouse / touch drag-to-look in FPS
  useEffect(() => {
    if (mode !== "fps") return;
    const canvas = gl.domElement;
    const getXY = (e) => e.touches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    const onDown = (e) => { isDragging.current = true; last.current = getXY(e); };
    const onUp   = ()  => { isDragging.current = false; };
    const onMove = (e) => {
      if (!isDragging.current) return;
      const cur = getXY(e);
      yaw.current   -= (cur.x - last.current.x) * 0.0035;
      pitch.current  = Math.max(-1.1, Math.min(0.88, pitch.current - (cur.y - last.current.y) * 0.0035));
      last.current   = cur;
    };
    canvas.addEventListener("mousedown",  onDown);
    window.addEventListener("mouseup",    onUp);
    window.addEventListener("mousemove",  onMove);
    canvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchend",   onUp);
    window.addEventListener("touchmove",  onMove, { passive: false });
    return () => {
      canvas.removeEventListener("mousedown",  onDown);
      window.removeEventListener("mouseup",    onUp);
      window.removeEventListener("mousemove",  onMove);
      canvas.removeEventListener("touchstart", onDown);
      window.removeEventListener("touchend",   onUp);
      window.removeEventListener("touchmove",  onMove);
    };
  }, [mode, gl]);

  // WASD keyboard movement
  useEffect(() => {
    if (mode !== "fps") return;
    const K = keys.current;
    const onDown = (e) => {
      if (e.key === "w" || e.key === "W" || e.key === "ArrowUp")    K.w = true;
      if (e.key === "s" || e.key === "S" || e.key === "ArrowDown")  K.s = true;
      if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft")  K.a = true;
      if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") K.d = true;
      if (e.key === "Shift") K.shift = true;
    };
    const onUp = (e) => {
      if (e.key === "w" || e.key === "W" || e.key === "ArrowUp")    K.w = false;
      if (e.key === "s" || e.key === "S" || e.key === "ArrowDown")  K.s = false;
      if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft")  K.a = false;
      if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") K.d = false;
      if (e.key === "Shift") K.shift = false;
    };
    const onBlur = () => { K.w = K.s = K.a = K.d = K.shift = false; };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup",   onUp);
    window.addEventListener("blur",    onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup",   onUp);
      window.removeEventListener("blur",    onBlur);
      K.w = K.s = K.a = K.d = K.shift = false;
    };
  }, [mode]);

  useFrame((_, delta) => {
    if (mode !== "fps") return;
    if (animating.current) {
      animT.current = Math.min(1, animT.current + delta * 1.8);
      const t = animT.current * animT.current * (3 - 2 * animT.current);
      camera.position.lerpVectors(startPos.current, fpsTarget.current, t);
      if (animT.current >= 1) { animating.current = false; camera.position.copy(fpsTarget.current); }
    } else {
      // WASD movement — project forward/right from current yaw
      const spd  = keys.current.shift ? 3.6 : 1.6;
      const sinY = Math.sin(yaw.current);
      const cosY = Math.cos(yaw.current);
      if (keys.current.w) { fpsTarget.current.x -= sinY * spd * delta; fpsTarget.current.z -= cosY * spd * delta; }
      if (keys.current.s) { fpsTarget.current.x += sinY * spd * delta; fpsTarget.current.z += cosY * spd * delta; }
      if (keys.current.a) { fpsTarget.current.x -= cosY * spd * delta; fpsTarget.current.z += sinY * spd * delta; }
      if (keys.current.d) { fpsTarget.current.x += cosY * spd * delta; fpsTarget.current.z -= sinY * spd * delta; }
      // Clamp inside building bounds
      fpsTarget.current.x = Math.max(-B_W / 2 + 0.28, Math.min(B_W / 2 - 0.28, fpsTarget.current.x));
      fpsTarget.current.z = Math.max(-B_D / 2 + 0.28, Math.min(B_D / 2 - 0.28, fpsTarget.current.z));
      camera.position.copy(fpsTarget.current);
    }
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;
    // Push position + yaw to minimap ref
    if (playerPosRef?.current) {
      playerPosRef.current.x   = fpsTarget.current.x;
      playerPosRef.current.z   = fpsTarget.current.z;
      playerPosRef.current.yaw = yaw.current;
    }
  });

  return null;
}

function CameraFovSetter({ fov }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }, [fov, camera]);
  return null;
}

// ─── Iron Man targeting reticle ───────────────────────────────────────────────
function TargetReticle({ size, buildProgressRef, revealStart, revealEnd }) {
  const outerRef = useRef();
  const innerRef = useRef();
  useFrame(({ clock }) => {
    const t  = clock.elapsedTime;
    const lp = Math.max(0, Math.min(1, (buildProgressRef.current - revealStart) / Math.max(0.001, revealEnd - revealStart)));
    if (outerRef.current) { outerRef.current.rotation.z += 0.014; outerRef.current.material.opacity = 0.72 * lp; }
    if (innerRef.current) { innerRef.current.rotation.z -= 0.026; innerRef.current.material.opacity = (0.5 + Math.sin(t * 4.8) * 0.22) * lp; }
  });
  const r1 = size * 0.95, r2 = size * 0.60;
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh ref={outerRef}><ringGeometry args={[r1, r1 + size * 0.1, 6]} /><meshBasicMaterial color="#ff2255" transparent opacity={0} side={THREE.DoubleSide} /></mesh>
      <mesh ref={innerRef}><ringGeometry args={[r2, r2 + size * 0.07, 8]} /><meshBasicMaterial color="#ffaa22" transparent opacity={0} side={THREE.DoubleSide} /></mesh>
      <mesh><circleGeometry args={[size * 0.32, 8]} /><meshBasicMaterial color="#ff2255" transparent opacity={0.07} /></mesh>
      {[0, Math.PI / 2].map((rot, i) => (
        <mesh key={i} rotation-z={rot}><boxGeometry args={[r1 * 2.5, 0.005, 0.005]} /><meshBasicMaterial color="#ff2255" transparent opacity={0.3} /></mesh>
      ))}
      {[[1,1],[-1,1],[1,-1],[-1,-1]].map(([sx,sy],i) => (
        <group key={i} position={[sx*r1*0.82, sy*r1*0.82, 0]}>
          <mesh position={[sx*0.048,0,0]}><boxGeometry args={[0.096,0.006,0.006]} /><meshBasicMaterial color="#ff2255" transparent opacity={0.6} /></mesh>
          <mesh position={[0,sy*0.048,0]}><boxGeometry args={[0.006,0.096,0.006]} /><meshBasicMaterial color="#ff2255" transparent opacity={0.6} /></mesh>
        </group>
      ))}
    </group>
  );
}

// ─── Employee avatar (FPS mode) ───────────────────────────────────────────────
function EmployeeAvatar({ emp, buildProgressRef }) {
  const bodyRef  = useRef();
  const headRef  = useRef();
  const glowRef  = useRef();
  const [hovered, setHovered] = useState(false);
  const col = DEPT_COLORS[emp.dept] || "#00f5ff";
  const isOvertime = emp.status === "overtime";

  useFrame(({ clock }) => {
    const t  = clock.elapsedTime;
    const lp = Math.min(1, buildProgressRef.current * 2.2);
    const bob = Math.sin(t * 1.8 + emp.x * 3.1) * 0.018;
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.13 + bob;
      bodyRef.current.material.opacity = 0.88 * lp;
      bodyRef.current.material.emissiveIntensity = isOvertime
        ? (0.35 + Math.abs(Math.sin(t * 2.8)) * 0.25) * lp
        : 0.22 * lp;
    }
    if (headRef.current) {
      headRef.current.position.y = 0.38 + bob;
      headRef.current.material.opacity = 0.92 * lp;
    }
    if (glowRef.current) {
      glowRef.current.material.opacity =
        (hovered ? 0.28 : 0.07) * lp + Math.sin(t * 2.2) * 0.02;
    }
  });

  return (
    <group position={[emp.x, 0, emp.z]}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Torso */}
      <mesh ref={bodyRef} position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.052, 0.064, 0.26, 10]} />
        <meshStandardMaterial color={col} emissive={new THREE.Color(col)}
          emissiveIntensity={0.22} transparent opacity={0.88} />
      </mesh>
      {/* Head */}
      <mesh ref={headRef} position={[0, 0.38, 0]}>
        <sphereGeometry args={[0.062, 10, 10]} />
        <meshStandardMaterial color={col} emissive={new THREE.Color(col)}
          emissiveIntensity={0.18} transparent opacity={0.92} />
      </mesh>
      {/* Ground glow */}
      <mesh ref={glowRef} position={[0, 0.004, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.13, 16]} />
        <meshBasicMaterial color={col} transparent opacity={0.07} />
      </mesh>
      {/* Overtime indicator ring */}
      {isOvertime && (
        <mesh position={[0, 0.38, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.09, 0.105, 16]} />
          <meshBasicMaterial color="#ffaa22" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Hover badge */}
      {hovered && (
        <Html position={[0, 0.64, 0]} center occlude={false}>
          <div style={{
            background: "rgba(2,8,22,0.97)", border: `1px solid ${col}55`,
            borderRadius: 8, padding: "8px 12px", fontFamily: "'Orbitron',sans-serif",
            fontSize: "8px", color: col, minWidth: 148, textAlign: "left",
            boxShadow: `0 0 18px ${col}33`, pointerEvents: "none", lineHeight: 1.6,
          }}>
            <div style={{ fontWeight: 700, fontSize: "10px", marginBottom: 3 }}>{emp.name}</div>
            <div style={{ color: "#3a6278", marginBottom: 2 }}>{emp.id}</div>
            <div style={{ marginBottom: 2 }}>{emp.dept} · Clearance {emp.auth}</div>
            <div style={{ color: isOvertime ? "#ffaa22" : col }}>
              {emp.hours}h today {isOvertime ? "⚠ OVERTIME" : ""}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// ─── Room furniture (FPS mode) ────────────────────────────────────────────────
function RoomFurniture({ room, buildProgressRef }) {
  const refs = useRef([]);
  useFrame(() => {
    const lp = Math.min(1, buildProgressRef.current * 1.6);
    refs.current.forEach(r => { if (r) r.material.opacity = 0.32 * lp; });
  });

  const nm = room.name.toLowerCase();
  const isServer  = nm.includes("server") || nm.includes("electrical");
  const isMeeting = nm.includes("meet") || nm.includes("board") || nm.includes("conf");
  const isHVAC    = nm.includes("hvac") || nm.includes("roof");
  const isLobby   = nm.includes("lobby") || nm.includes("reception") || nm.includes("pantry");

  if (isServer) {
    const rackX = [-room.rW * 0.30, 0, room.rW * 0.30].slice(0, Math.max(1, Math.floor(room.rW / 0.42)));
    return (
      <group>
        {rackX.map((rx, i) => (
          <mesh key={i} ref={el => refs.current[i] = el} position={[rx, 0.19, 0]}>
            <boxGeometry args={[0.14, 0.38, room.rD * 0.68]} />
            <meshStandardMaterial color="#031428" emissive={new THREE.Color(0x004488)}
              emissiveIntensity={0.22} transparent opacity={0.32} metalness={0.82} roughness={0.18} />
          </mesh>
        ))}
      </group>
    );
  }

  if (isMeeting) {
    const tableR = Math.min(room.rW, room.rD) * 0.28;
    const seats  = Math.min(8, Math.floor(tableR * 28));
    return (
      <group>
        <mesh ref={el => refs.current[0] = el} position={[0, 0.092, 0]}>
          <cylinderGeometry args={[tableR, tableR, 0.018, 20]} />
          <meshStandardMaterial color="#030c1e" emissive={new THREE.Color(0x220066)}
            emissiveIntensity={0.25} transparent opacity={0.32} />
        </mesh>
        {Array.from({ length: seats }, (_, i) => {
          const a = (i / seats) * Math.PI * 2;
          return (
            <mesh key={i} ref={el => refs.current[i + 1] = el}
              position={[Math.cos(a) * (tableR + 0.12), 0.07, Math.sin(a) * (tableR + 0.12)]}>
              <boxGeometry args={[0.075, 0.11, 0.075]} />
              <meshBasicMaterial color="#8b5cf6" transparent opacity={0.22} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (isHVAC || isLobby) {
    return (
      <group>
        {[[- room.rW * 0.3, -room.rD * 0.2], [room.rW * 0.3, room.rD * 0.2]].map(([px, pz], i) => (
          <mesh key={i} ref={el => refs.current[i] = el} position={[px, 0.12, pz]}>
            <boxGeometry args={[0.32, 0.24, 0.20]} />
            <meshStandardMaterial color="#040e20" emissive={new THREE.Color(0x003344)}
              emissiveIntensity={0.18} transparent opacity={0.32} metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>
    );
  }

  // Default: office desks + monitors
  const cols = Math.max(1, Math.floor(room.rW / 0.46));
  const total = Math.min(8, cols * Math.max(1, Math.floor(room.rD / 0.42)));
  return (
    <group>
      {Array.from({ length: total }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const px = -room.rW * 0.35 + c * (room.rW * 0.7 / Math.max(1, cols - 1));
        const pz = -room.rD * 0.28 + r * (room.rD * 0.56 / Math.max(1, Math.ceil(total / cols) - 1));
        return (
          <group key={i} ref={el => refs.current[i] = el} position={[px, 0, pz]}>
            <mesh position={[0, 0.086, 0]}>
              <boxGeometry args={[0.26, 0.013, 0.15]} />
              <meshStandardMaterial color="#031428" emissive={new THREE.Color(0x002244)}
                emissiveIntensity={0.14} transparent opacity={0.32} metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.175, -0.052]}>
              <boxGeometry args={[0.15, 0.105, 0.007]} />
              <meshBasicMaterial color="#00f5ff" transparent opacity={0.25} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ─── FPS room interior (visible from inside the building) ─────────────────────
function RoomFPS({ room, buildProgressRef }) {
  const col = sc(room.status);
  const floorRef     = useRef();
  const wallRef0     = useRef(); // front (−Z)
  const wallRef1     = useRef(); // back  (+Z)
  const wallRef2     = useRef(); // left  (−X)
  const wallRef3     = useRef(); // right (+X)
  const faultRef     = useRef();
  const lightRef     = useRef();
  const labelDivRef  = useRef();

  useFrame(({ clock }) => {
    const t  = clock.elapsedTime;
    const bp = buildProgressRef.current;
    const lp = Math.min(1, bp * 1.8);

    // Floor zone glow
    if (floorRef.current) {
      floorRef.current.material.opacity =
        room.status === "critical" ? (0.22 + Math.abs(Math.sin(t * 4.2)) * 0.20) * lp :
        room.status === "warning"  ? (0.14 + Math.abs(Math.sin(t * 2.4)) * 0.10) * lp :
        0.07 * lp;
    }

    // Wall glow
    const wallOp =
      room.status === "critical" ? (0.22 + Math.abs(Math.sin(t * 3.8)) * 0.15) * lp :
      room.status === "warning"  ? 0.14 * lp : 0.07 * lp;
    for (const r of [wallRef0, wallRef1, wallRef2, wallRef3])
      if (r.current) r.current.material.opacity = wallOp;

    // Fault panel pulse
    if (faultRef.current) {
      faultRef.current.material.opacity =
        room.status === "critical" ? (0.55 + Math.abs(Math.sin(t * 4.5)) * 0.35) * lp :
        room.status === "warning"  ? (0.35 + Math.abs(Math.sin(t * 2.8)) * 0.20) * lp : 0;
    }

    // Room point light
    if (lightRef.current) {
      lightRef.current.intensity =
        room.status === "critical" ? (0.7 + Math.abs(Math.sin(t * 3.5)) * 0.5) * lp :
        room.status === "warning"  ? (0.35 + Math.abs(Math.sin(t * 2.0)) * 0.25) * lp :
        0.08 * lp;
    }

    // Label fade in
    if (labelDivRef.current)
      labelDivRef.current.style.opacity = String(Math.max(0, Math.min(1, (lp - 0.4) / 0.6)));
  });

  const hw = room.rW / 2, hd = room.rD / 2;

  return (
    <group position={[room.x, 0, room.z]}>
      {/* Colored floor zone */}
      <mesh ref={floorRef} position={[0, 0.005, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[room.rW * 0.88, room.rD * 0.88]} />
        <meshBasicMaterial color={col} transparent opacity={0} />
      </mesh>

      {/* Status-colored point light */}
      <pointLight ref={lightRef} color={col} intensity={0} distance={room.rW * 3.5} decay={2} position={[0, WALL_H * 0.65, 0]} />

      {/* Room boundary walls – all DoubleSide so visible from inside */}
      <mesh ref={wallRef0} position={[0, WALL_H / 2, -hd]}>
        <planeGeometry args={[room.rW, WALL_H]} />
        <meshBasicMaterial color={col} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={wallRef1} position={[0, WALL_H / 2, hd]}>
        <planeGeometry args={[room.rW, WALL_H]} />
        <meshBasicMaterial color={col} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={wallRef2} position={[-hw, WALL_H / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[room.rD, WALL_H]} />
        <meshBasicMaterial color={col} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={wallRef3} position={[hw, WALL_H / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[room.rD, WALL_H]} />
        <meshBasicMaterial color={col} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Fault panel on back wall */}
      {room.status !== "normal" && (
        <mesh ref={faultRef} position={[0, WALL_H * 0.52, hd - 0.003]} rotation-y={Math.PI}>
          <planeGeometry args={[room.rW * 0.62, WALL_H * 0.54]} />
          <meshBasicMaterial color={col} transparent opacity={0} />
        </mesh>
      )}

      {/* Room furniture */}
      <RoomFurniture room={room} buildProgressRef={buildProgressRef} />

      {/* Iron Man reticle for critical rooms */}
      {room.status === "critical" && (
        <group position={[0, WALL_H * 0.5, 0]}>
          <TargetReticle size={Math.max(room.rW, room.rD) * 0.5} buildProgressRef={buildProgressRef} revealStart={0.15} revealEnd={0.65} />
        </group>
      )}

      {/* Floating room label */}
      <Html position={[0, WALL_H + 0.13, 0]} center occlude={false}>
        <div ref={labelDivRef} style={{
          opacity: 0, fontFamily:"'Orbitron',sans-serif", fontSize:"7.5px",
          color: col, background:"rgba(2,10,24,0.92)", border:`1px solid ${col}44`,
          borderRadius:"5px", padding:"4px 9px", textAlign:"center",
          whiteSpace:"nowrap", boxShadow:`0 0 10px ${col}22`,
          letterSpacing:"0.05em", pointerEvents:"none",
        }}>
          <div style={{ fontWeight:700, marginBottom:2, fontSize:"8.5px" }}>{room.name}</div>
          {room.fault && <div style={{ fontSize:"7px", marginBottom:1 }}>{room.fault}</div>}
          <div style={{ color:"#3a6278", fontFamily:"monospace", fontSize:"6.5px" }}>
            {room.temp}°C · {room.power}kW
          </div>
        </div>
      </Html>
    </group>
  );
}

// ─── Full floor interior (rendered in FPS mode) ───────────────────────────────
function FloorFPSInterior({ floorNum, buildProgressRef }) {
  const rooms   = useMemo(() => getRoomPositions(floorNum), [floorNum]);
  const baseY   = floorBaseY(floorNum) + SLAB_H;
  const gridRef = useRef();
  const ceilRef = useRef();
  const stripR0 = useRef(), stripR1 = useRef(), stripR2 = useRef();

  useFrame(() => {
    const lp = Math.min(1, buildProgressRef.current * 2.5);
    if (gridRef.current)  gridRef.current.material.opacity  = 0.09 * lp;
    if (ceilRef.current)  ceilRef.current.material.opacity  = 0.05 * lp;
    for (const r of [stripR0, stripR1, stripR2])
      if (r.current) r.current.material.opacity = 0.22 * lp;
  });

  return (
    <group position={[0, baseY, 0]}>
      {/* Dark solid floor so you feel grounded */}
      <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[B_W - 0.08, B_D - 0.08]} />
        <meshStandardMaterial color="#030c18" roughness={0.92} metalness={0.1} />
      </mesh>

      {/* Holographic floor grid */}
      <mesh ref={gridRef} position={[0, 0.004, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[B_W - 0.1, B_D - 0.1, 14, 10]} />
        <meshBasicMaterial color="#00f5ff" wireframe transparent opacity={0} />
      </mesh>

      {/* Ceiling plane */}
      <mesh ref={ceilRef} position={[0, INT_H - 0.008, 0]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[B_W - 0.08, B_D - 0.08]} />
        <meshBasicMaterial color="#040c1a" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Ceiling accent light strips */}
      {[[-B_W*0.28, stripR0], [0, stripR1], [B_W*0.28, stripR2]].map(([xp, ref], i) => (
        <mesh key={i} ref={ref} position={[xp, INT_H - 0.008, 0]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[0.055, B_D * 0.72]} />
          <meshBasicMaterial color="#00f5ff" transparent opacity={0} />
        </mesh>
      ))}

      {/* Rooms */}
      {rooms.map(room => <RoomFPS key={room.id} room={room} buildProgressRef={buildProgressRef} />)}

      {/* Employee avatars */}
      {(EMPLOYEES[floorNum] || []).map(emp => (
        <EmployeeAvatar key={emp.id} emp={emp} buildProgressRef={buildProgressRef} />
      ))}
    </group>
  );
}

// ─── Curtain-wall face ────────────────────────────────────────────────────────
function CurtainFace({ faceW, faceH, nx, ny, col, opacity }) {
  const panes = useMemo(() => {
    const cellW = faceW / nx, cellH = faceH / ny;
    const out = [];
    for (let xi = 0; xi < nx; xi++)
      for (let yi = 0; yi < ny; yi++)
        out.push({ x:(xi+0.5)*cellW - faceW/2, y:(yi+0.5)*cellH - faceH/2, pw:cellW*0.68, ph:cellH*0.72 });
    return out;
  }, [faceW, faceH, nx, ny]);

  return (
    <group>
      <mesh>
        <planeGeometry args={[faceW, faceH]} />
        <meshBasicMaterial color="#050e1e" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      {panes.map((p,i) => (
        <mesh key={i} position={[p.x, p.y, 0.002]}>
          <planeGeometry args={[p.pw, p.ph]} />
          <meshBasicMaterial color={col} transparent opacity={opacity} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Per-floor building shell ─────────────────────────────────────────────────
function OfficeFloor({ floor, selected, status, onClickFloor, mode, isActiveFloor }) {
  const y   = floorBaseY(floor);
  const col = sc(status);
  const emi = se(status);
  const interiorRef = useRef();
  const wireRef     = useRef();
  const slabGlowRef = useRef();
  const divRef      = useRef();
  const topGlowRef  = useRef();
  const isGhost     = mode === "fps" && !isActiveFloor;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!interiorRef.current) return;

    if (isGhost) {
      interiorRef.current.material.opacity           = 0.02;
      interiorRef.current.material.emissiveIntensity = 0.01;
      if (wireRef.current)     wireRef.current.material.opacity     = 0.03;
      if (slabGlowRef.current) slabGlowRef.current.material.opacity = 0.04;
      if (divRef.current)      divRef.current.material.opacity      = 0.01;
      if (topGlowRef.current)  topGlowRef.current.material.opacity  = 0.004;
      return;
    }
    if (mode === "fps" && isActiveFloor) {
      interiorRef.current.material.opacity           = 0.03;
      interiorRef.current.material.emissiveIntensity = 0.02;
      if (wireRef.current)     wireRef.current.material.opacity     = 0.08;
      if (slabGlowRef.current) slabGlowRef.current.material.opacity = 0.07;
      return;
    }

    // Overview — bright holographic look
    const slabBase = 0.30 + Math.sin(t * 1.2 + floor * 0.65) * 0.09;
    if (slabGlowRef.current)
      slabGlowRef.current.material.opacity =
        status === "critical" ? (0.58 + Math.abs(Math.sin(t * 3.8)) * 0.32)
        : selected            ? (slabBase + 0.16)
        : slabBase;

    if (status === "critical") {
      const p = 0.18 + Math.abs(Math.sin(t * 3.8)) * 0.22;
      interiorRef.current.material.emissiveIntensity = p;
      if (wireRef.current) wireRef.current.material.opacity = 0.22 + Math.abs(Math.sin(t * 3.8)) * 0.26;
    } else if (selected) {
      interiorRef.current.material.emissiveIntensity = 0.24 + Math.sin(t * 2.0) * 0.08;
      if (wireRef.current) wireRef.current.material.opacity = 0.55;
    } else {
      interiorRef.current.material.emissiveIntensity = 0.12 + Math.sin(t * 0.8 + floor * 0.4) * 0.04;
      if (wireRef.current) wireRef.current.material.opacity = 0.38 + Math.sin(t * 1.1 + floor * 0.5) * 0.06;
    }
    if (divRef.current)      divRef.current.material.opacity      = 0.06 + Math.sin(t * 0.6 + floor * 0.3) * 0.02;
    if (topGlowRef.current)  topGlowRef.current.material.opacity  = selected ? 0.45 + Math.sin(t * 2) * 0.1 : 0.14;
  });

  const paneOpacity     = isGhost ? 0.02 : (mode === "fps" && isActiveFloor) ? 0.55 : selected ? 0.72 : status === "critical" ? 0.52 : 0.32;
  const interiorOpacity = isGhost ? 0.01 : selected ? 0.12 : 0.05;
  const floatY          = selected && mode === "overview" ? 0.04 : 0;
  const wallFront = { nx:8, ny:3 };
  const wallSide  = { nx:5, ny:3 };

  return (
    <group position={[0, y + floatY, 0]}>
      {/* Concrete slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[B_W, SLAB_H, B_D]} />
        <meshStandardMaterial color="#0a1828" metalness={0.65} roughness={0.28} transparent opacity={isGhost ? 0.1 : 1} />
      </mesh>

      {/* Interior volume */}
      <mesh ref={interiorRef} position={[0, SLAB_H + INT_H * 0.5, 0]}>
        <boxGeometry args={[B_W - 0.06, INT_H - 0.02, B_D - 0.06]} />
        <meshStandardMaterial color="#04091a" emissive={emi} emissiveIntensity={0.06} transparent opacity={interiorOpacity} />
      </mesh>

      {/* Wireframe shell */}
      <mesh ref={wireRef} position={[0, SLAB_H + INT_H * 0.5, 0]}>
        <boxGeometry args={[B_W, INT_H, B_D]} />
        <meshBasicMaterial color={col} transparent opacity={0.1} wireframe />
      </mesh>

      {/* Ceiling glow */}
      <mesh ref={topGlowRef} position={[0, SLAB_H + INT_H, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[B_W, B_D]} />
        <meshBasicMaterial color={col} transparent opacity={0.07} />
      </mesh>

      {/* Slab horizontal glow band — the dominant bright edge visible from outside */}
      <mesh ref={slabGlowRef} position={[0, SLAB_H + 0.003, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[B_W + 0.22, B_D + 0.22]} />
        <meshBasicMaterial color={col} transparent opacity={0} />
      </mesh>

      {/* Underside slab bounce glow */}
      <mesh position={[0, -0.002, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[B_W + 0.08, B_D + 0.08]} />
        <meshBasicMaterial color="#0088cc" transparent opacity={isGhost ? 0.008 : 0.045} side={THREE.DoubleSide} />
      </mesh>

      {/* Interior room grid — wireframe subdivision visible through glass */}
      <mesh ref={divRef} position={[0, SLAB_H + INT_H * 0.5, 0]}>
        <boxGeometry args={[B_W * 0.72, INT_H * 0.86, B_D * 0.72]} />
        <meshBasicMaterial color={col} transparent opacity={0} wireframe />
      </mesh>

      {/* Curtain walls – DoubleSide so they're visible from inside in FPS */}
      {!isGhost && (
        <>
          <group position={[0, SLAB_H + INT_H*0.5, B_D*0.5+0.001]}>
            <CurtainFace faceW={B_W-0.18} faceH={INT_H-0.04} nx={wallFront.nx} ny={wallFront.ny} col={col} opacity={paneOpacity} />
          </group>
          <group position={[0, SLAB_H + INT_H*0.5, -B_D*0.5-0.001]} rotation-y={Math.PI}>
            <CurtainFace faceW={B_W-0.18} faceH={INT_H-0.04} nx={wallFront.nx} ny={wallFront.ny} col={col} opacity={paneOpacity} />
          </group>
          <group position={[-B_W*0.5-0.001, SLAB_H + INT_H*0.5, 0]} rotation-y={-Math.PI/2}>
            <CurtainFace faceW={B_D-0.18} faceH={INT_H-0.04} nx={wallSide.nx} ny={wallSide.ny} col={col} opacity={paneOpacity} />
          </group>
          <group position={[B_W*0.5+0.001, SLAB_H + INT_H*0.5, 0]} rotation-y={Math.PI/2}>
            <CurtainFace faceW={B_D-0.18} faceH={INT_H-0.04} nx={wallSide.nx} ny={wallSide.ny} col={col} opacity={paneOpacity} />
          </group>
        </>
      )}

      {/* Click target */}
      <mesh position={[0, SLAB_H + INT_H*0.5, 0]} onClick={e => { e.stopPropagation(); onClickFloor(floor); }}>
        <boxGeometry args={[B_W+0.3, UNIT_H+0.1, B_D+0.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Floor chip label */}
      <Html position={[B_W*0.5+0.42, SLAB_H+INT_H*0.5, 0]} center occlude={false}>
        <div className={`twin-floor-chip${selected ? " selected" : ""}`} style={{ opacity: isGhost ? 0.15 : 1 }}>
          F{floor}
        </div>
      </Html>
    </group>
  );
}

// ─── L-shaped wing extension (left side, floors 1-3) ─────────────────────────
const WING_W  = 1.82;
const WING_D  = 1.58;
const WING_CX = -(B_W / 2 + WING_W / 2);
const WING_CZ = B_D * 0.14;   // slight rear offset creates the L-shape
const WING_FLOORS = [1, 2, 3];

function BuildingWing() {
  const slabRefs   = useRef([]);
  const cornerRefs = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    slabRefs.current.forEach((r, i) => {
      if (r) r.material.opacity = 0.28 + Math.sin(t * 1.2 + i * 0.75) * 0.10;
    });
    cornerRefs.current.forEach((r, i) => {
      if (r) r.material.opacity = 0.38 + Math.sin(t * 1.5 + i * 0.9) * 0.16;
    });
  });

  return (
    <group position={[WING_CX, 0, WING_CZ]}>
      {WING_FLOORS.map((f, fi) => {
        const y = floorBaseY(f);
        return (
          <group key={f} position={[0, y, 0]}>
            {/* Concrete slab */}
            <mesh>
              <boxGeometry args={[WING_W, SLAB_H, WING_D]} />
              <meshStandardMaterial color="#0a1828" metalness={0.65} roughness={0.28} />
            </mesh>

            {/* Interior volume — very transparent */}
            <mesh position={[0, SLAB_H + INT_H * 0.5, 0]}>
              <boxGeometry args={[WING_W - 0.06, INT_H - 0.02, WING_D - 0.06]} />
              <meshBasicMaterial color="#04091a" transparent opacity={0.04} />
            </mesh>

            {/* Bright slab glow band */}
            <mesh ref={el => slabRefs.current[fi] = el} position={[0, SLAB_H + 0.003, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[WING_W + 0.18, WING_D + 0.18]} />
              <meshBasicMaterial color="#00f5ff" transparent opacity={0.3} />
            </mesh>

            {/* Glass curtain — front face (+Z) */}
            <group position={[0, SLAB_H + INT_H * 0.5, WING_D * 0.5 + 0.001]}>
              <CurtainFace faceW={WING_W - 0.1} faceH={INT_H - 0.04} nx={4} ny={3} col="#00f5ff" opacity={0.32} />
            </group>
            {/* Glass curtain — back face (−Z) */}
            <group position={[0, SLAB_H + INT_H * 0.5, -WING_D * 0.5 - 0.001]} rotation-y={Math.PI}>
              <CurtainFace faceW={WING_W - 0.1} faceH={INT_H - 0.04} nx={4} ny={3} col="#00f5ff" opacity={0.32} />
            </group>
            {/* Glass curtain — left face (−X) */}
            <group position={[-WING_W * 0.5 - 0.001, SLAB_H + INT_H * 0.5, 0]} rotation-y={-Math.PI / 2}>
              <CurtainFace faceW={WING_D - 0.1} faceH={INT_H - 0.04} nx={3} ny={3} col="#00f5ff" opacity={0.32} />
            </group>

            {/* Wireframe interior grid */}
            <mesh position={[0, SLAB_H + INT_H * 0.5, 0]}>
              <boxGeometry args={[WING_W * 0.72, INT_H * 0.86, WING_D * 0.72]} />
              <meshBasicMaterial color="#00f5ff" transparent opacity={0.07} wireframe />
            </mesh>
          </group>
        );
      })}

      {/* Glowing corner edge strips — 3 exposed corners of the wing */}
      {[
        [-WING_W * 0.5, -WING_D * 0.5],
        [-WING_W * 0.5,  WING_D * 0.5],
        [ WING_W * 0.5, -WING_D * 0.5],
        [ WING_W * 0.5,  WING_D * 0.5],
      ].map(([cx, cz], i) => {
        const totalH = WING_FLOORS.length * UNIT_H;
        return (
          <mesh key={i} ref={el => cornerRefs.current[i] = el}
            position={[cx, BASE_Y + totalH * 0.5, cz]}>
            <boxGeometry args={[0.015, totalH, 0.015]} />
            <meshBasicMaterial color="#00f5ff" transparent opacity={0.45} />
          </mesh>
        );
      })}

      {/* Horizontal wing slab beams */}
      {WING_FLOORS.map(f => {
        const fy = floorBaseY(f) + SLAB_H * 0.5;
        return (
          <group key={f}>
            <mesh position={[0, fy + 0.018, WING_D * 0.5 + 0.055]}>
              <boxGeometry args={[WING_W + 0.12, 0.034, 0.07]} />
              <meshStandardMaterial color="#060f1a" emissive={new THREE.Color(0x001e3e)} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
            <mesh position={[0, fy + 0.018, -WING_D * 0.5 - 0.055]}>
              <boxGeometry args={[WING_W + 0.12, 0.034, 0.07]} />
              <meshStandardMaterial color="#060f1a" emissive={new THREE.Color(0x001e3e)} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
            <mesh position={[-WING_W * 0.5 - 0.055, fy + 0.018, 0]}>
              <boxGeometry args={[0.07, 0.034, WING_D + 0.12]} />
              <meshStandardMaterial color="#060f1a" emissive={new THREE.Color(0x001e3e)} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ─── Architectural exterior frame (makes it non-boxy) ─────────────────────────
function BuildingExoskeleton() {
  const totalH = FLOORS.length * UNIT_H;
  const cY     = BASE_Y + totalH / 2;
  const emi    = new THREE.Color(0x001e3e);
  const mat    = { color:"#060f1e", emissive: emi, emissiveIntensity:0.18, metalness:0.88, roughness:0.1 };

  // L-shaped mega-columns at 4 corners
  const corners = [[1,1],[1,-1],[-1,1],[-1,-1]];

  return (
    <group>
      {corners.map(([sx, sz], i) => {
        const cx = sx * (B_W/2 + 0.07);
        const cz = sz * (B_D/2 + 0.07);
        return (
          <group key={i} position={[cx, cY, cz]}>
            {/* Leg along X */}
            <mesh position={[sx*(-0.075), 0, 0]}>
              <boxGeometry args={[0.20, totalH, 0.10]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            {/* Leg along Z */}
            <mesh position={[0, 0, sz*(-0.075)]}>
              <boxGeometry args={[0.10, totalH, 0.20]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            {/* Glowing outer edge strip */}
            <mesh>
              <boxGeometry args={[0.06, totalH, 0.06]} />
              <meshStandardMaterial color="#040c1a" emissive={new THREE.Color(0x00f5ff)} emissiveIntensity={0.08} metalness={0.95} roughness={0.05} />
            </mesh>
          </group>
        );
      })}

      {/* Horizontal structural beams at each floor */}
      {FLOORS.map(f => {
        const fy = floorBaseY(f) + SLAB_H * 0.5;
        return (
          <group key={f}>
            {/* Front beam */}
            <mesh position={[0, fy+0.018, B_D/2+0.07]}>
              <boxGeometry args={[B_W+0.16, 0.038, 0.08]} />
              <meshStandardMaterial color="#060f1a" emissive={emi} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Back beam */}
            <mesh position={[0, fy+0.018, -B_D/2-0.07]}>
              <boxGeometry args={[B_W+0.16, 0.038, 0.08]} />
              <meshStandardMaterial color="#060f1a" emissive={emi} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Left beam */}
            <mesh position={[-B_W/2-0.07, fy+0.018, 0]}>
              <boxGeometry args={[0.08, 0.038, B_D+0.16]} />
              <meshStandardMaterial color="#060f1a" emissive={emi} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Right beam */}
            <mesh position={[B_W/2+0.07, fy+0.018, 0]}>
              <boxGeometry args={[0.08, 0.038, B_D+0.16]} />
              <meshStandardMaterial color="#060f1a" emissive={emi} emissiveIntensity={0.14} metalness={0.78} roughness={0.22} />
            </mesh>
          </group>
        );
      })}

      {/* Diagonal cross-bracing on front/back face (between every 2 floors) */}
      {[1, 3].map(f => {
        const y0 = floorBaseY(f);
        const y1 = y0 + UNIT_H * 2;
        const cy = (y0 + y1) / 2;
        const diagH = y1 - y0;
        const angle = Math.atan2(diagH, B_W);
        return (
          <group key={f}>
            {/* Front face X */}
            <mesh position={[0, cy, B_D/2+0.07]} rotation-z={angle}>
              <boxGeometry args={[Math.sqrt(B_W*B_W + diagH*diagH), 0.022, 0.042]} />
              <meshStandardMaterial color="#08162a" emissive={emi} emissiveIntensity={0.1} metalness={0.82} roughness={0.2} />
            </mesh>
            <mesh position={[0, cy, B_D/2+0.07]} rotation-z={-angle}>
              <boxGeometry args={[Math.sqrt(B_W*B_W + diagH*diagH), 0.022, 0.042]} />
              <meshStandardMaterial color="#08162a" emissive={emi} emissiveIntensity={0.1} metalness={0.82} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* Base plinth – wider at ground */}
      <mesh position={[0, BASE_Y * 0.5, 0]}>
        <boxGeometry args={[B_W + 0.35, BASE_Y, B_D + 0.35]} />
        <meshStandardMaterial color="#060d1c" emissive={emi} emissiveIntensity={0.06} metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

// ─── Building roof (more dramatic) ────────────────────────────────────────────
function BuildingRoof() {
  const y = floorBaseY(FLOORS.length) + UNIT_H;
  const antennaRef = useRef();
  const crownRefs  = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (antennaRef.current)
      antennaRef.current.material.opacity = Math.sin(t * 5) > 0 ? 0.95 : 0.1;
    crownRefs.current.forEach((r, i) => {
      if (!r) return;
      r.material.opacity = 0.35 + Math.sin(t * 1.8 + i * 1.1) * 0.2;
    });
  });

  return (
    <group position={[0, y, 0]}>
      {/* Main roof slab */}
      <mesh castShadow>
        <boxGeometry args={[B_W + 0.06, SLAB_H * 2.5, B_D + 0.06]} />
        <meshStandardMaterial color="#0a1828" metalness={0.75} roughness={0.22} />
      </mesh>

      {/* Crown – setback mechanical floor */}
      <mesh position={[0, SLAB_H * 1.5 + 0.22, 0]}>
        <boxGeometry args={[B_W * 0.7, 0.44, B_D * 0.7]} />
        <meshStandardMaterial color="#0c1e34" emissive={new THREE.Color(0x003355)} emissiveIntensity={0.18} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Crown glow edges */}
      {[[B_W*0.35, B_D*0.35],[B_W*0.35,-B_D*0.35],[-B_W*0.35,B_D*0.35],[-B_W*0.35,-B_D*0.35]].map(([ex,ez],i)=>(
        <mesh key={i} ref={el=>crownRefs.current[i]=el} position={[ex, SLAB_H*1.5+0.44, ez]}>
          <boxGeometry args={[0.02, 0.46, 0.02]} />
          <meshBasicMaterial color="#00f5ff" transparent opacity={0.35} />
        </mesh>
      ))}

      {/* HVAC units */}
      {[[-1.1, 0.5],[0.7,-0.75],[-0.2,-0.85],[1.3,0.1]].map(([hx,hz],i)=>(
        <group key={i} position={[hx, SLAB_H, hz]}>
          <mesh><boxGeometry args={[0.44,0.22,0.32]} /><meshStandardMaterial color="#0e2038" emissive={new THREE.Color(0x003355)} emissiveIntensity={0.12} /></mesh>
          <mesh position={[0,0.17,0]}><cylinderGeometry args={[0.065,0.08,0.12,10]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.5} /></mesh>
        </group>
      ))}

      {/* Main antenna */}
      <group position={[1.45, SLAB_H, 0.9]}>
        <mesh position={[0,0.55,0]}><cylinderGeometry args={[0.012,0.012,1.1,8]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.65} /></mesh>
        <mesh ref={antennaRef} position={[0,1.12,0]}><sphereGeometry args={[0.048,8,8]} /><meshBasicMaterial color="#ff2255" transparent opacity={0.9} /></mesh>
      </group>

      {/* Secondary mast */}
      <mesh position={[-1.5,SLAB_H+0.2,-0.85]}><cylinderGeometry args={[0.01,0.01,0.4,8]} /><meshBasicMaterial color="#8b5cf6" transparent opacity={0.5} /></mesh>

      {/* Roof cross-wires */}
      {[0,Math.PI/2].map((rot,i)=>(
        <mesh key={i} position={[0,SLAB_H*0.5,0]} rotation-y={rot}><boxGeometry args={[B_W,0.008,0.01]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.2} /></mesh>
      ))}
    </group>
  );
}

// ─── Vertical glowing edge strips ─────────────────────────────────────────────
function CornerEdgeStrips() {
  const totalH = FLOORS.length * UNIT_H;
  const refs   = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((r,i) => { if (r) r.material.opacity = 0.45 + Math.sin(t * 1.4 + i * 0.8) * 0.18; });
  });
  return (
    <group>
      {[[-B_W*0.5,B_D*0.5],[B_W*0.5,B_D*0.5],[-B_W*0.5,-B_D*0.5],[B_W*0.5,-B_D*0.5]].map(([cx,cz],i)=>(
        <mesh key={i} ref={el=>refs.current[i]=el} position={[cx, BASE_Y+totalH*0.5, cz]}>
          <boxGeometry args={[0.018, totalH, 0.018]} />
          <meshBasicMaterial color="#00f5ff" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Scan line ────────────────────────────────────────────────────────────────
function ScanLine() {
  const ref = useRef(), trailRef = useRef();
  const totalH = FLOORS.length * UNIT_H + 0.4;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = (clock.elapsedTime * 0.32) % 1;
    const yp = BASE_Y - 0.05 + t * totalH;
    ref.current.position.y = yp;
    ref.current.material.opacity = 0.22 + Math.sin(t * Math.PI) * 0.38;
    if (trailRef.current) { trailRef.current.position.y = yp - 0.08; trailRef.current.material.opacity = (0.22 + Math.sin(t * Math.PI) * 0.38) * 0.4; }
  });
  return (
    <group>
      <mesh ref={ref} rotation-x={-Math.PI/2}><planeGeometry args={[B_W+0.7,B_D+0.7]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh ref={trailRef} rotation-x={-Math.PI/2}><planeGeometry args={[B_W+1.0,B_D+1.0]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.1} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

// ─── Data stream particles ────────────────────────────────────────────────────
function StreamDot({ x, z, col, speed, phase, size, len }) {
  const ref = useRef();
  const maxY = BASE_Y + FLOORS.length * UNIT_H + 0.7;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = ((clock.elapsedTime * speed + phase) % (Math.PI * 2)) / (Math.PI * 2);
    ref.current.position.y = BASE_Y - 0.1 + t * (maxY - BASE_Y);
    ref.current.material.opacity = Math.sin(t * Math.PI) * 0.85;
  });
  return <mesh ref={ref} position={[x, BASE_Y, z]}><boxGeometry args={[size,len,size]} /><meshBasicMaterial color={col} transparent opacity={0.7} /></mesh>;
}

function DataStreams() {
  const streams = useMemo(() => Array.from({length:28}, (_,i) => {
    const angle = (i/28)*Math.PI*2 + (i%2)*0.22;
    const r = 2.1 + (i%4)*0.42;
    return { x:Math.cos(angle)*r, z:Math.sin(angle)*r, col:i%3===0?"#ff2255":i%3===1?"#ffaa22":"#00f5ff", speed:0.22+(i%9)*0.08, phase:(i/28)*Math.PI*2, size:0.028+(i%3)*0.018, len:0.07+(i%5)*0.04 };
  }), []);
  return <group>{streams.map((s,i)=><StreamDot key={i} {...s} />)}</group>;
}

// ─── Holographic base plate ───────────────────────────────────────────────────
function HoloBase() {
  const ringRefs = useRef([]);
  const radii  = [2.3,3.1,3.9,4.7];
  const colors = ["#00f5ff","#8b5cf6","#00f5ff","#4444ff"];
  const speeds = [0.14,-0.1,0.2,-0.14];
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ringRefs.current.forEach((r,i) => { if (!r) return; r.rotation.z = t*speeds[i]; r.material.opacity = 0.06+Math.sin(t*1.3+i*0.9)*0.04; });
  });
  const radials = useMemo(() => Array.from({length:12},(_,i)=>(i/12)*Math.PI*2),[]);
  return (
    <group position={[0,0.004,0]} rotation-x={-Math.PI/2}>
      {radii.map((r,i)=><mesh key={i} ref={el=>ringRefs.current[i]=el}><ringGeometry args={[r-0.06,r,128]} /><meshBasicMaterial color={colors[i]} transparent opacity={0.07} side={THREE.DoubleSide} /></mesh>)}
      <mesh><circleGeometry args={[2.2,128]} /><meshBasicMaterial color="#00c8ff" transparent opacity={0.022} /></mesh>
      {radials.map((angle,i)=><mesh key={i} position={[Math.cos(angle)*2.35, Math.sin(angle)*2.35, 0]} rotation={[0,0,angle]}><boxGeometry args={[4.7,0.008,0.008]} /><meshBasicMaterial color="#00f5ff" transparent opacity={0.045} /></mesh>)}
    </group>
  );
}

// ─── Alert ring ───────────────────────────────────────────────────────────────
function FloorAlertRing({ selectedFloor, floorStates }) {
  const ref = useRef();
  const col = sc(floorStates[selectedFloor] || "normal");
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const s = 1 + ((Math.sin(t*2.9)+1)/2)*0.32;
    ref.current.scale.set(s,s,1);
    ref.current.material.opacity = 0.06+((Math.sin(t*2.9)+1)/2)*0.28;
  });
  return (
    <mesh ref={ref} position={[0, floorMidY(selectedFloor), 0]} rotation-x={-Math.PI/2}>
      <ringGeometry args={[2.1,2.65,128]} />
      <meshBasicMaterial color={col} transparent opacity={0.14} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ─── City context ─────────────────────────────────────────────────────────────
function CityBlocks() {
  const blocks = useMemo(() => {
    const arr = [];
    for (let ix=-10; ix<=10; ix+=2)
      for (let iz=-9; iz<=9; iz+=2) {
        if (Math.abs(ix)<=2.6 && Math.abs(iz)<=2.0) continue;
        const h = 0.5+(((Math.abs(ix*3+iz*7)+13)%9+9)%9)*0.38;
        arr.push({ x:ix*0.85, z:iz*0.85, h });
      }
    return arr;
  }, []);
  return (
    <group>
      {blocks.map((b,i)=>(
        <group key={i} position={[b.x,0,b.z]}>
          <mesh position={[0,b.h*0.5,0]}><boxGeometry args={[0.62,b.h,0.62]} /><meshStandardMaterial color="#060f20" transparent opacity={0.82} emissive={new THREE.Color(0x0a1e34)} emissiveIntensity={0.1} /></mesh>
          {Array.from({length:Math.max(1,Math.floor(b.h*2.8))},(_,wi)=>(
            <mesh key={wi} position={[0,0.22+wi*0.28,0.318]}><planeGeometry args={[0.24,0.1]} /><meshBasicMaterial color="#003e5c" transparent opacity={0.55} side={THREE.DoubleSide} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ─── Overlay constants ────────────────────────────────────────────────────────
const DUCT_POS   = [[-B_W*0.34,-B_D*0.27],[B_W*0.34,-B_D*0.27],[0,B_D*0.32]];
const FLOOR_TEMPS  = { 1:22, 2:23, 3:35, 4:22, 5:29 };
const FLOOR_POWER  = { 1:12.4, 2:31.4, 3:82.3, 4:21.3, 5:62.1 };
const FLOOR_FIRE   = { 1:0.40, 2:0.15, 3:0.88, 4:0.20, 5:0.62 };

// ─── HVAC Overlay ─────────────────────────────────────────────────────────────
function HVACOverlay() {
  const particleRefs = useRef([]);
  const ductRefs     = useRef([]);
  const maxY = BASE_Y + FLOORS.length * UNIT_H;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ductRefs.current.forEach((r, i) => {
      if (r) r.material.opacity = 0.28 + Math.sin(t * 1.8 + i) * 0.12;
    });
    particleRefs.current.forEach((r, i) => {
      if (!r) return;
      const speed = 0.26 + (i % 5) * 0.06;
      const phase = (i / particleRefs.current.length) * Math.PI * 2;
      const frac  = ((t * speed + phase) % (Math.PI * 2)) / (Math.PI * 2);
      r.position.y = BASE_Y + frac * (maxY - BASE_Y);
      r.material.opacity = Math.sin(frac * Math.PI) * 0.82;
    });
  });

  const particles = useMemo(() => Array.from({ length: 42 }, (_, i) => {
    const di = i % DUCT_POS.length;
    const [dx, dz] = DUCT_POS[di];
    return { x: dx + (Math.random() - 0.5) * 0.12, z: dz + (Math.random() - 0.5) * 0.12, di };
  }), []);

  return (
    <group>
      {/* Vertical duct shafts */}
      {DUCT_POS.map(([dx, dz], i) => {
        const h = FLOORS.length * UNIT_H;
        return (
          <group key={i} position={[dx, BASE_Y + h / 2, dz]}>
            <mesh ref={el => ductRefs.current[i] = el}>
              <cylinderGeometry args={[0.055, 0.055, h, 10]} />
              <meshBasicMaterial color="#00aaff" transparent opacity={0.3} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.09, 0.09, h, 10]} />
              <meshBasicMaterial color="#0066cc" transparent opacity={0.06} wireframe />
            </mesh>
          </group>
        );
      })}
      {/* Flow particles */}
      {particles.map((p, i) => (
        <mesh key={i} ref={el => particleRefs.current[i] = el} position={[p.x, BASE_Y, p.z]}>
          <sphereGeometry args={[0.022, 6, 6]} />
          <meshBasicMaterial color="#22ddff" transparent opacity={0.7} />
        </mesh>
      ))}
      {/* Floor temp heatmap planes */}
      {FLOORS.map(f => {
        const temp  = FLOOR_TEMPS[f] || 22;
        const norm  = Math.min(1, (temp - 18) / 22);
        const r = Math.floor(norm * 255);
        const b = Math.floor((1 - norm) * 220);
        const col = `rgb(${r},80,${b})`;
        return (
          <mesh key={f} position={[0, floorBaseY(f) + SLAB_H + 0.01, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[B_W - 0.22, B_D - 0.22]} />
            <meshBasicMaterial color={col} transparent opacity={0.08 + norm * 0.18} />
          </mesh>
        );
      })}
    </group>
  );
}

// ─── Power Overlay ────────────────────────────────────────────────────────────
function PowerOverlay() {
  const packetRefs = useRef([]);
  const riserRef   = useRef();
  const maxY = BASE_Y + FLOORS.length * UNIT_H;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (riserRef.current) riserRef.current.material.opacity = 0.22 + Math.sin(t * 2.4) * 0.08;
    packetRefs.current.forEach((r, i) => {
      if (!r) return;
      const frac = ((t * (0.3 + (i % 4) * 0.07) + i * 0.7) % (Math.PI * 2)) / (Math.PI * 2);
      r.position.y = BASE_Y + frac * (maxY - BASE_Y);
      r.material.opacity = Math.sin(frac * Math.PI) * 0.9;
    });
  });

  return (
    <group>
      {/* Vertical electrical riser – right side */}
      <mesh ref={riserRef} position={[B_W * 0.42, BASE_Y + (FLOORS.length * UNIT_H) / 2, 0]}>
        <boxGeometry args={[0.042, FLOORS.length * UNIT_H, 0.042]} />
        <meshBasicMaterial color="#ffaa22" transparent opacity={0.25} />
      </mesh>
      {/* Packets up the riser */}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} ref={el => packetRefs.current[i] = el}
          position={[B_W * 0.42, BASE_Y, (i % 3 - 1) * 0.02]}>
          <boxGeometry args={[0.028, 0.055, 0.028]} />
          <meshBasicMaterial color="#ffcc44" transparent opacity={0.8} />
        </mesh>
      ))}
      {/* Horizontal feeder lines + power bars per floor */}
      {FLOORS.map(f => {
        const pw   = FLOOR_POWER[f] || 10;
        const norm = Math.min(1, pw / 100);
        const col  = norm > 0.7 ? "#ff4422" : norm > 0.4 ? "#ffaa22" : "#44ffaa";
        return (
          <group key={f} position={[0, floorBaseY(f) + SLAB_H * 0.5, 0]}>
            <mesh position={[B_W * 0.21, 0, 0]}>
              <boxGeometry args={[B_W * 0.42, 0.012, 0.012]} />
              <meshBasicMaterial color="#ffaa22" transparent opacity={0.28} />
            </mesh>
            <mesh position={[-B_W * 0.5 * (1 - norm) * 0.5 - B_W * 0.5 * norm / 2, 0.065, -B_D * 0.44]}>
              <boxGeometry args={[B_W * norm * 0.88, 0.028, 0.028]} />
              <meshBasicMaterial color={col} transparent opacity={0.55} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ─── Network Overlay ──────────────────────────────────────────────────────────
function NetworkOverlay() {
  const pktRefs  = useRef([]);
  const wifiRefs = useRef([]);
  const maxY = BASE_Y + FLOORS.length * UNIT_H;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    pktRefs.current.forEach((r, i) => {
      if (!r) return;
      const frac = ((t * (0.28 + (i % 6) * 0.05) + i * 0.55) % (Math.PI * 2)) / (Math.PI * 2);
      r.position.y = BASE_Y + frac * (maxY - BASE_Y);
      r.material.opacity = Math.sin(frac * Math.PI) * 0.85;
    });
    wifiRefs.current.forEach((r, i) => {
      if (!r) return;
      const pulse = ((t * 0.9 + i * 0.6) % 1);
      r.scale.setScalar(0.3 + pulse * 1.1);
      r.material.opacity = (1 - pulse) * 0.4;
    });
  });

  return (
    <group>
      {/* Purple backbone cable – left side */}
      <mesh position={[-B_W * 0.42, BASE_Y + (FLOORS.length * UNIT_H) / 2, 0]}>
        <boxGeometry args={[0.038, FLOORS.length * UNIT_H, 0.038]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.3} />
      </mesh>
      {/* Data packets */}
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={i} ref={el => pktRefs.current[i] = el}
          position={[-B_W * 0.42, BASE_Y, (i % 4 - 1.5) * 0.015]}>
          <boxGeometry args={[0.022, 0.04, 0.022]} />
          <meshBasicMaterial color="#bb88ff" transparent opacity={0.8} />
        </mesh>
      ))}
      {/* WiFi rings per floor */}
      {FLOORS.map((f, fi) => (
        <mesh key={f} ref={el => wifiRefs.current[fi] = el}
          position={[0, floorMidY(f), 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.5, 0.62, 32]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* Horizontal feeder lines */}
      {FLOORS.map(f => (
        <mesh key={f} position={[0, floorBaseY(f) + SLAB_H * 0.5, 0]}>
          <boxGeometry args={[B_W * 0.84, 0.01, 0.01]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.22} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Security Overlay ─────────────────────────────────────────────────────────
const SEC_CAMS = [
  { f:1, x:-B_W*0.38, z:-B_D*0.38, online:true  },
  { f:1, x: B_W*0.38, z:-B_D*0.38, online:true  },
  { f:2, x:-B_W*0.38, z: B_D*0.38, online:true  },
  { f:2, x: B_W*0.38, z:-B_D*0.38, online:false },
  { f:3, x: 0,        z:-B_D*0.38, online:true  },
  { f:4, x:-B_W*0.38, z:-B_D*0.38, online:true  },
  { f:5, x: B_W*0.38, z: B_D*0.38, online:true  },
];

function SecurityOverlay() {
  const ringRefs = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ringRefs.current.forEach((r, i) => {
      if (!r) return;
      const cam = SEC_CAMS[i];
      const pulse = cam.online
        ? 0.18 + Math.sin(t * 2.2 + i) * 0.1
        : 0.55 + Math.abs(Math.sin(t * 4.5 + i)) * 0.35;
      r.material.opacity = pulse;
      r.material.color.set(cam.online ? "#22ff88" : "#ff2255");
    });
  });

  return (
    <group>
      {SEC_CAMS.map((cam, i) => {
        const cy = floorMidY(cam.f);
        const col = cam.online ? "#22ff88" : "#ff2255";
        return (
          <group key={i} position={[cam.x, cy, cam.z]}>
            {/* Camera body */}
            <mesh>
              <boxGeometry args={[0.06, 0.04, 0.1]} />
              <meshBasicMaterial color={col} transparent opacity={0.7} />
            </mesh>
            {/* FOV cone */}
            <mesh position={[0, 0, 0.18]} rotation-x={Math.PI / 2}>
              <coneGeometry args={[0.22, 0.36, 8, 1, true]} />
              <meshBasicMaterial color={col} transparent opacity={0.08} side={THREE.DoubleSide} />
            </mesh>
            {/* Pulse ring */}
            <mesh ref={el => ringRefs.current[i] = el} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[0.12, 0.18, 16]} />
              <meshBasicMaterial color={col} transparent opacity={0.2} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ─── Fire Safety Overlay ──────────────────────────────────────────────────────
function FireOverlay() {
  const heatRefs = useRef([]);
  const evacRefs = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    heatRefs.current.forEach((r, i) => {
      if (r) r.material.opacity = (0.06 + Math.sin(t * 1.6 + i * 0.8) * 0.04) * (FLOOR_FIRE[i + 1] || 0);
    });
    evacRefs.current.forEach((r, i) => {
      if (r) { const d = ((t * 0.55 + i * 0.45) % 1); r.material.opacity = Math.sin(d * Math.PI) * 0.55; }
    });
  });

  const evacPts = useMemo(() => [
    [[-B_W*0.4, -B_D*0.4], [-B_W*0.4, B_D*0.42]],
    [[B_W*0.4, -B_D*0.4], [B_W*0.4, B_D*0.42]],
    [[0, -B_D*0.4], [0, B_D*0.42]],
  ], []);

  return (
    <group>
      {/* Fire risk heatmap per floor */}
      {FLOORS.map((f, fi) => {
        const risk = FLOOR_FIRE[f] || 0;
        const r = Math.floor(risk * 255);
        return (
          <mesh key={f} ref={el => heatRefs.current[fi] = el}
            position={[0, floorBaseY(f) + SLAB_H + 0.012, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[B_W - 0.24, B_D - 0.24]} />
            <meshBasicMaterial color={`rgb(${r},${Math.floor((1-risk)*60)},0)`} transparent opacity={0.1 * risk} />
          </mesh>
        );
      })}
      {/* Evacuation route lines */}
      {FLOORS.map((f, fi) => (
        <group key={f} position={[0, floorBaseY(f) + SLAB_H + 0.025, 0]}>
          {evacPts.map(([[x0,z0],[x1,z1]], ei) => {
            const mx=(x0+x1)/2, mz=(z0+z1)/2;
            const dx=x1-x0, dz=z1-z0;
            const len=Math.sqrt(dx*dx+dz*dz);
            const angle=Math.atan2(dx,dz);
            return (
              <mesh key={ei} ref={el=>{ if(el) evacRefs.current[fi*3+ei]=el; }}
                position={[mx,0,mz]} rotation-y={angle}>
                <boxGeometry args={[0.016, 0.008, len]} />
                <meshBasicMaterial color="#ffee00" transparent opacity={0.5} />
              </mesh>
            );
          })}
          {/* Sprinkler points */}
          {DUCT_POS.map(([dx,dz], si) => (
            <mesh key={si} position={[dx, INT_H - 0.04, dz]}>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshBasicMaterial color={FLOOR_FIRE[f] > 0.5 ? "#ff4400" : "#00ddff"} transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ─── System overlay switch ─────────────────────────────────────────────────────
function SystemOverlay({ mode }) {
  if (mode === "hvac")     return <HVACOverlay />;
  if (mode === "power")    return <PowerOverlay />;
  if (mode === "network")  return <NetworkOverlay />;
  if (mode === "security") return <SecurityOverlay />;
  if (mode === "fire")     return <FireOverlay />;
  return null;
}

// ─── Minimap overlay (2-D canvas, reads playerPosRef each RAF) ────────────────
function MinimapOverlay({ playerPosRef, activeFloor }) {
  const canvasRef = useRef();
  const rooms = useMemo(() => (activeFloor ? getRoomPositions(activeFloor) : []), [activeFloor]);
  const employees = useMemo(() => (EMPLOYEES[activeFloor] || []), [activeFloor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId;
    const SCALE = 30;   // px per Three.js unit
    const W = canvas.width;
    const H = canvas.height;
    const CX = W / 2;
    const CZ = H / 2;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = "rgba(2,8,22,0.90)";
      ctx.fillRect(0, 0, W, H);

      // Building outline
      ctx.strokeStyle = "rgba(0,245,255,0.45)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(CX - (B_W / 2) * SCALE, CZ - (B_D / 2) * SCALE, B_W * SCALE, B_D * SCALE);

      // Rooms
      rooms.forEach(room => {
        const c = room.status === "critical" ? "#ff2255" : room.status === "warning" ? "#ffaa22" : "#00f5ff";
        const rx = CX + (room.x - room.rW / 2) * SCALE;
        const rz = CZ + (room.z - room.rD / 2) * SCALE;
        ctx.fillStyle = c + "1a";
        ctx.strokeStyle = c + "88";
        ctx.lineWidth = 0.8;
        ctx.fillRect(rx, rz, room.rW * SCALE, room.rD * SCALE);
        ctx.strokeRect(rx, rz, room.rW * SCALE, room.rD * SCALE);
      });

      // Employee dots
      employees.forEach(emp => {
        const dc = DEPT_COLORS[emp.dept] || "#00f5ff";
        const ex = CX + emp.x * SCALE;
        const ez = CZ + emp.z * SCALE;
        ctx.fillStyle = dc;
        ctx.beginPath();
        ctx.arc(ex, ez, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Player dot + direction arrow
      const pos = playerPosRef.current;
      const px = CX + pos.x * SCALE;
      const pz = CZ + pos.z * SCALE;
      const yaw = pos.yaw || 0;

      // Direction cone
      ctx.fillStyle = "rgba(0,245,255,0.15)";
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.arc(px, pz, 14, -yaw - Math.PI / 2 - 0.45, -yaw - Math.PI / 2 + 0.45);
      ctx.closePath();
      ctx.fill();

      // Player dot
      ctx.fillStyle = "#00f5ff";
      ctx.shadowBlur = 6;
      ctx.shadowColor = "#00f5ff";
      ctx.beginPath();
      ctx.arc(px, pz, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Forward arrow
      ctx.strokeStyle = "#00f5ff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.lineTo(px - Math.sin(yaw) * 11, pz - Math.cos(yaw) * 11);
      ctx.stroke();

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [rooms, employees, playerPosRef]);

  return (
    <div style={{
      position: "absolute", bottom: 44, left: 186, zIndex: 18,
      border: "1px solid rgba(0,245,255,0.22)", borderRadius: 8,
      overflow: "hidden", boxShadow: "0 0 16px rgba(0,245,255,0.14)",
    }}>
      <div style={{
        fontFamily: "'Orbitron',sans-serif", fontSize: "7px",
        color: "rgba(0,245,255,0.48)", background: "rgba(2,8,22,0.92)",
        padding: "2px 7px", letterSpacing: "0.14em",
        borderBottom: "1px solid rgba(0,245,255,0.1)",
      }}>
        FLOOR {activeFloor} · MINIMAP
      </div>
      <canvas ref={canvasRef} width={162} height={122} />
    </div>
  );
}

// ─── HUD corner bracket ───────────────────────────────────────────────────────
function HudBracket({ top, bottom, left, right }) {
  return <div style={{ position:"absolute", width:22, height:22, top, bottom, left, right,
    borderTop:    top    != null ? "2px solid rgba(0,245,255,0.5)" : undefined,
    borderBottom: bottom != null ? "2px solid rgba(0,245,255,0.5)" : undefined,
    borderLeft:   left   != null ? "2px solid rgba(0,245,255,0.5)" : undefined,
    borderRight:  right  != null ? "2px solid rgba(0,245,255,0.5)" : undefined,
  }} />;
}

// ─── Main exported component ──────────────────────────────────────────────────
export default function HologramTwin({ selectedFloor, onSelectFloor, floorStates, overlayMode = "overview" }) {
  const [mode, setMode]           = useState("overview"); // "overview" | "fps" | "drone"
  const [activeFloor, setActiveFloor] = useState(null);
  const buildProgressRef = useRef(0);
  const controlsRef      = useRef();
  const playerPosRef     = useRef({ x: 0, z: 0, yaw: 0 });

  const handleFloorClick = useCallback((f) => {
    setActiveFloor(f);
    setMode("fps");
    onSelectFloor(f);
  }, [onSelectFloor]);

  const handleExit = useCallback(() => {
    setMode("overview");
    setActiveFloor(null);
    onSelectFloor(null);
  }, [onSelectFloor]);

  // Build progress animation
  useEffect(() => {
    if (mode !== "fps") { buildProgressRef.current = 0; return; }
    buildProgressRef.current = 0;
    let rafId, startTs = null;
    const step = (ts) => {
      if (!startTs) startTs = ts;
      buildProgressRef.current = Math.min(1, (ts - startTs) / 1800);
      if (buildProgressRef.current < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [mode, activeFloor]);

  const currentRooms  = activeFloor ? (FLOOR_ROOMS[activeFloor] || []) : [];
  const faultCount    = currentRooms.filter(r => r.status !== "normal").length;
  const criticalCount = currentRooms.filter(r => r.status === "critical").length;
  const floorStatus   = activeFloor ? (floorStates[activeFloor] || "normal") : "normal";

  return (
    <div className="twin-scene-shell" style={{ position:"relative", overflow:"hidden" }}>
      <Canvas camera={{ position:[9,6,9], fov:38 }} shadows>
        <color attach="background" args={["#020810"]} />
        <fog attach="fog" args={["#020810", 14, 34]} />

        <CameraFovSetter fov={mode === "fps" ? 72 : mode === "drone" ? 30 : 38} />
        <CameraController mode={mode} activeFloor={activeFloor} controlsRef={controlsRef} playerPosRef={playerPosRef} />

        <ambientLight intensity={mode === "fps" ? 0.55 : 0.32} />
        <directionalLight castShadow intensity={1.5} position={[7,12,5]} shadow-mapSize={[2048,2048]} shadow-bias={-0.0004} />
        <pointLight position={[-5,4.5,-3.5]} intensity={0.9}  color="#00c8ff" />
        <pointLight position={[5.5,3.5,-4]}  intensity={0.65} color="#6633ff" />
        <pointLight position={[0,9,1]}        intensity={0.28} color="#00f5ff" />

        <mesh rotation-x={-Math.PI/2} receiveShadow>
          <planeGeometry args={[40,40]} />
          <meshStandardMaterial color="#040c1a" roughness={0.96} />
        </mesh>
        <Grid position={[0,0.001,0]} args={[30,30]} cellSize={0.65} cellThickness={0.28} cellColor="#0d1e32" sectionSize={2.6} sectionThickness={0.55} sectionColor="#142840" fadeDistance={28} fadeStrength={1.3} infiniteGrid />

        <HoloBase />
        {mode === "overview" && <CityBlocks />}
        <DataStreams />
        {mode === "overview" && <CornerEdgeStrips />}
        {mode === "overview" && <ScanLine />}

        {/* Building structure */}
        <BuildingExoskeleton />
        <BuildingWing />
        {FLOORS.map(f => (
          <OfficeFloor key={f} floor={f}
            selected={selectedFloor === f || activeFloor === f}
            status={floorStates[f] || "normal"}
            onClickFloor={handleFloorClick}
            mode={mode}
            isActiveFloor={f === activeFloor}
          />
        ))}
        <BuildingRoof />
        <SystemOverlay mode={overlayMode} />

        {/* FPS interior */}
        {mode === "fps" && activeFloor && (
          <FloorFPSInterior floorNum={activeFloor} buildProgressRef={buildProgressRef} />
        )}

        {/* Alert ring in overview */}
        {mode === "overview" && selectedFloor && (
          <FloorAlertRing selectedFloor={selectedFloor} floorStates={floorStates} />
        )}

        <Environment preset="city" />

        <OrbitControls
          ref={controlsRef}
          enabled={mode === "overview" || mode === "drone"}
          enablePan={false}
          minDistance={mode === "drone" ? 6 : 5.5}
          maxDistance={mode === "drone" ? 22 : 18}
          minPolarAngle={mode === "drone" ? 0.08 : 0.25}
          maxPolarAngle={mode === "drone" ? Math.PI / 3.2 : Math.PI / 2.05}
          autoRotate={mode === "overview" || mode === "drone"}
          autoRotateSpeed={mode === "drone" ? 1.4 : 0.38}
        />
      </Canvas>

      {/* ── FPS Iron Man HUD ── */}
      {mode === "fps" && activeFloor && (
        <div style={{ position:"absolute", inset:0, pointerEvents:"none", fontFamily:"'Orbitron',sans-serif" }}>
          <HudBracket top={8}    left={8}  />
          <HudBracket top={8}    right={8} />
          <HudBracket bottom={8} left={8}  />
          <HudBracket bottom={8} right={8} />

          {/* Minimap */}
          <MinimapOverlay playerPosRef={playerPosRef} activeFloor={activeFloor} />

          {/* WASD hint */}
          <div style={{
            position:"absolute", bottom:42, left:"50%", transform:"translateX(-50%)",
            display:"flex", gap:6, pointerEvents:"none",
          }}>
            {["W","A","S","D"].map(k => (
              <div key={k} style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:"9px", fontWeight:700,
                color:"rgba(0,245,255,0.5)", background:"rgba(0,245,255,0.07)",
                border:"1px solid rgba(0,245,255,0.2)", borderRadius:4,
                padding:"3px 7px", letterSpacing:"0.06em",
              }}>{k}</div>
            ))}
            <div style={{ fontSize:"8px", color:"rgba(0,245,255,0.28)",
              alignSelf:"center", marginLeft:4, letterSpacing:"0.08em" }}>
              MOVE · SHIFT SPRINT
            </div>
          </div>

          {/* Crosshair */}
          <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none" }}>
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ opacity:0.45 }}>
              <line x1="14" y1="0"  x2="14" y2="10" stroke="#00f5ff" strokeWidth="1.2" />
              <line x1="14" y1="18" x2="14" y2="28" stroke="#00f5ff" strokeWidth="1.2" />
              <line x1="0"  y1="14" x2="10" y2="14" stroke="#00f5ff" strokeWidth="1.2" />
              <line x1="18" y1="14" x2="28" y2="14" stroke="#00f5ff" strokeWidth="1.2" />
              <circle cx="14" cy="14" r="3" fill="none" stroke="#00f5ff" strokeWidth="1" />
            </svg>
          </div>

          {/* Top bar */}
          <div style={{ position:"absolute", top:0, left:0, right:0, padding:"10px 18px",
            background:"linear-gradient(180deg,rgba(2,10,24,0.9) 0%,transparent 100%)",
            display:"flex", alignItems:"center", gap:14, pointerEvents:"all" }}>
            <button onClick={handleExit} style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"9.5px", color:"#00f5ff",
              background:"rgba(0,245,255,0.08)", border:"1px solid rgba(0,245,255,0.32)",
              borderRadius:"6px", padding:"5px 13px", cursor:"pointer", letterSpacing:"0.1em",
            }}
              onMouseEnter={e=>{ e.currentTarget.style.background="rgba(0,245,255,0.18)"; e.currentTarget.style.boxShadow="0 0 14px rgba(0,245,255,0.28)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.background="rgba(0,245,255,0.08)"; e.currentTarget.style.boxShadow="none"; }}>
              ← EXIT
            </button>
            <div style={{ flex:1, textAlign:"center", letterSpacing:"0.08em" }}>
              <span style={{ color:"#3a6278", fontSize:"9px" }}>FLOOR </span>
              <span style={{ color:sc(floorStatus), fontSize:"14px", fontWeight:700, textShadow:`0 0 12px ${sc(floorStatus)}` }}>{activeFloor}</span>
              <span style={{ color:"#3a6278", fontSize:"9px", marginLeft:8 }}>· FIRST PERSON VIEW · DRAG TO LOOK</span>
            </div>
            <div style={{ display:"flex", gap:14, fontSize:"9px", letterSpacing:"0.06em" }}>
              <span style={{ color:"#3a6278" }}>ROOMS <span style={{ color:"#c0e8ff" }}>{currentRooms.length}</span></span>
              <span style={{ color:"#3a6278" }}>FAULTS <span style={{ color:faultCount>0?"#ffaa22":"#c0e8ff" }}>{faultCount}</span></span>
              <span style={{ color:"#3a6278" }}>CRITICAL <span style={{ color:criticalCount>0?"#ff2255":"#c0e8ff" }}>{criticalCount}</span></span>
            </div>
          </div>

          {/* Side scan lines */}
          {[{left:16},{right:16}].map((s,i)=>(
            <div key={i} style={{ position:"absolute", top:0, bottom:0, width:1, ...s,
              background:"linear-gradient(180deg,transparent,rgba(0,245,255,0.2) 30%,rgba(0,245,255,0.2) 70%,transparent)" }} />
          ))}

          {/* Bottom legend */}
          <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"10px 18px",
            background:"linear-gradient(0deg,rgba(2,10,24,0.9) 0%,transparent 100%)",
            display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center", alignItems:"center" }}>
            {currentRooms.map(room => (
              <div key={room.id} style={{ display:"flex", alignItems:"center", gap:5, fontSize:"8px", color:"#3a6278" }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:sc(room.status), boxShadow:`0 0 5px ${sc(room.status)}88`, flexShrink:0 }} />
                <span style={{ color:room.status!=="normal"?sc(room.status):"#5a8a9a", letterSpacing:"0.04em" }}>{room.name}</span>
                {room.fault && <span style={{ color:sc(room.status), opacity:0.7, fontSize:"7px" }}>({room.fault})</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Overview / Drone hint + Drone toggle ── */}
      {(mode === "overview" || mode === "drone") && (
        <div style={{ position:"absolute", bottom:10, left:"50%", transform:"translateX(-50%)",
          display:"flex", alignItems:"center", gap:12, pointerEvents:"all" }}>
          <span style={{
            fontFamily:"'Orbitron',sans-serif", fontSize:"8.5px",
            color:"rgba(0,245,255,0.36)", letterSpacing:"0.12em",
            textShadow:"0 0 8px rgba(0,245,255,0.18)", pointerEvents:"none", whiteSpace:"nowrap",
          }}>
            {mode === "drone" ? "DRONE SURVEILLANCE MODE · DRAG TO ORBIT" : "CLICK FLOOR TO ENTER · DRAG TO ROTATE"}
          </span>
          <button
            type="button"
            onClick={() => setMode(m => m === "drone" ? "overview" : "drone")}
            style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:"8px", letterSpacing:"0.1em",
              padding:"4px 10px", borderRadius:6, cursor:"pointer",
              border: mode === "drone"
                ? "1px solid rgba(139,92,246,0.55)" : "1px solid rgba(0,245,255,0.22)",
              background: mode === "drone"
                ? "rgba(139,92,246,0.15)" : "rgba(0,245,255,0.06)",
              color: mode === "drone" ? "#8b5cf6" : "rgba(0,245,255,0.5)",
              boxShadow: mode === "drone" ? "0 0 12px rgba(139,92,246,0.28)" : "none",
              transition:"all 0.2s",
            }}
          >
            {mode === "drone" ? "◉ DRONE ON" : "○ DRONE"}
          </button>
        </div>
      )}

      {/* ── Drone HUD overlay ── */}
      {mode === "drone" && (
        <div style={{ position:"absolute", inset:0, pointerEvents:"none",
          fontFamily:"'Orbitron',sans-serif" }}>
          <HudBracket top={8}    left={8}  />
          <HudBracket top={8}    right={8} />
          <HudBracket bottom={8} left={8}  />
          <HudBracket bottom={8} right={8} />
          <div style={{ position:"absolute", top:12, left:"50%", transform:"translateX(-50%)",
            fontSize:"9px", color:"rgba(139,92,246,0.65)", letterSpacing:"0.18em" }}>
            AERIAL SURVEILLANCE · AUTO-ORBIT
          </div>
          <div style={{
            position:"absolute", top:36, right:14,
            background:"rgba(2,6,18,0.88)", border:"1px solid rgba(139,92,246,0.22)",
            borderRadius:8, padding:"8px 12px", fontSize:"8px",
            color:"rgba(139,92,246,0.7)", letterSpacing:"0.08em", lineHeight:1.8,
          }}>
            <div>🏢 FLOORS MONITORED: 5</div>
            <div>📡 DRONE ALT: ~11.5m</div>
            <div>🔭 FOV: 30°</div>
            <div>🔄 ORBIT: AUTO</div>
          </div>
        </div>
      )}
    </div>
  );
}
