export const kpis = [
  { label: "Energy Efficiency", value: "82%" },
  { label: "Active Alerts", value: "4" },
  { label: "Predicted Failures", value: "2" },
  { label: "Connected Floors", value: "5" },
];

export const energySeries = [
  { day: "Mon", usage: 58, baseline: 54 },
  { day: "Tue", usage: 61, baseline: 55 },
  { day: "Wed", usage: 65, baseline: 57 },
  { day: "Thu", usage: 64, baseline: 57 },
  { day: "Fri", usage: 70, baseline: 58 },
  { day: "Sat", usage: 72, baseline: 60 },
  { day: "Sun", usage: 67, baseline: 59 },
];

export const zoneLoad = [
  { zone: "HVAC", score: 78 },
  { zone: "Lighting", score: 66 },
  { zone: "Elevators", score: 52 },
  { zone: "Water", score: 41 },
  { zone: "Security", score: 35 },
];

export const alerts = [
  "Floor 2 is using 20% more energy than baseline.",
  "Elevator vibration trend indicates maintenance needed in 5 days.",
  "HVAC zone A exceeds expected power draw by 8%.",
  "Lighting schedule mismatch detected after 9 PM.",
];

export const floorTelemetry = {
  1: {
    status: "Stable operation with low risk.",
    energy: 58,
    temperature: 23,
    risk: "Low",
  },
  2: {
    status: "Energy anomaly in HVAC cluster.",
    energy: 74,
    temperature: 26,
    risk: "Medium",
  },
  3: {
    status: "Minor anomaly in elevator vibration.",
    energy: 63,
    temperature: 24,
    risk: "Medium",
  },
  4: {
    status: "Cooling demand spike from peak occupancy.",
    energy: 68,
    temperature: 25,
    risk: "Medium",
  },
  5: {
    status: "AHU filter pressure warning.",
    energy: 71,
    temperature: 24,
    risk: "High",
  },
};

export const floorRooms = {
  1: [
    { id: "1-LBY", name: "Lobby", status: "ok", error: null, temp: 23, load: 54, position: [-1.4, 0.12, 0.9], size: [1.7, 0.22, 1.2] },
    { id: "1-SEC", name: "Security", status: "ok", error: null, temp: 22, load: 49, position: [1.2, 0.12, 0.9], size: [1.3, 0.22, 1.2] },
    { id: "1-UTIL", name: "Utility", status: "warn", error: "Pump pressure drift detected.", temp: 25, load: 64, position: [0, 0.12, -0.8], size: [2.8, 0.22, 1.3] },
  ],
  2: [
    { id: "2-HVA", name: "HVAC Zone A", status: "critical", error: "Fan coil current spike +19% over threshold.", temp: 29, load: 78, position: [-1.2, 0.12, 0.8], size: [1.6, 0.22, 1.3] },
    { id: "2-WRK", name: "Work Area", status: "warn", error: "After-hours lighting schedule mismatch.", temp: 26, load: 70, position: [1.2, 0.12, 0.8], size: [1.5, 0.22, 1.3] },
    { id: "2-MTG", name: "Meeting Pods", status: "ok", error: null, temp: 24, load: 58, position: [0, 0.12, -0.9], size: [2.9, 0.22, 1.2] },
  ],
  3: [
    { id: "3-ELE", name: "Elevator Core", status: "warn", error: "Vibration trend outside nominal envelope.", temp: 25, load: 63, position: [-1.1, 0.12, 0.8], size: [1.6, 0.22, 1.3] },
    { id: "3-OPS", name: "Ops Hub", status: "ok", error: null, temp: 24, load: 61, position: [1.2, 0.12, 0.8], size: [1.6, 0.22, 1.3] },
    { id: "3-STO", name: "Storage", status: "ok", error: null, temp: 23, load: 55, position: [0, 0.12, -0.85], size: [2.9, 0.22, 1.25] },
  ],
  4: [
    { id: "4-CL1", name: "Cluster A", status: "warn", error: "Cooling demand spike from occupancy burst.", temp: 27, load: 71, position: [-1.2, 0.12, 0.75], size: [1.6, 0.22, 1.3] },
    { id: "4-CL2", name: "Cluster B", status: "ok", error: null, temp: 24, load: 60, position: [1.2, 0.12, 0.75], size: [1.6, 0.22, 1.3] },
    { id: "4-MEP", name: "MEP Bay", status: "warn", error: "Chilled water flow variance.", temp: 26, load: 67, position: [0, 0.12, -0.88], size: [2.9, 0.22, 1.25] },
  ],
  5: [
    { id: "5-AHU", name: "AHU Room", status: "critical", error: "Filter pressure critical and airflow reduced.", temp: 30, load: 81, position: [-1.2, 0.12, 0.78], size: [1.6, 0.22, 1.3] },
    { id: "5-CMD", name: "Command Deck", status: "ok", error: null, temp: 23, load: 56, position: [1.2, 0.12, 0.78], size: [1.6, 0.22, 1.3] },
    { id: "5-PWR", name: "Power Room", status: "warn", error: "Phase imbalance warning on panel B.", temp: 28, load: 74, position: [0, 0.12, -0.9], size: [2.9, 0.22, 1.25] },
  ],
};

export const maintenanceRows = [
  { id: "EQ-201", asset: "Elevator B", health: 68, failureDays: 5, action: "Inspect motor bearings" },
  { id: "EQ-118", asset: "AHU-04", health: 61, failureDays: 7, action: "Replace filter and calibrate fan" },
  { id: "EQ-052", asset: "Chiller-02", health: 73, failureDays: 12, action: "Check compressor load" },
  { id: "EQ-334", asset: "Pump-11", health: 84, failureDays: 20, action: "Routine preventive service" },
];
