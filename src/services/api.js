const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("sb_token");
  const headers = {
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(payload.detail || "Request failed");
  }

  return response.json();
}

export function signup(data) {
  return request("/auth/signup", { method: "POST", body: JSON.stringify(data) });
}

export function login(data) {
  return request("/auth/login", { method: "POST", body: JSON.stringify(data) });
}

export function getCurrentUser() {
  return request("/auth/me");
}

export function getDashboardSummary() {
  return request("/dashboard-summary");
}

export function getAlerts() {
  return request("/alerts");
}

export function getEnergyAnalysis() {
  return request("/energy-analysis");
}

export function getMaintenancePrediction() {
  return request("/maintenance-prediction");
}

export function getModelStatus() {
  return request("/model-status");
}

export function uploadData(file) {
  const body = new FormData();
  body.append("file", file);
  return request("/upload-data", { method: "POST", body });
}
