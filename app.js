const themeToggle = document.getElementById("theme-toggle");
const openModalBtn = document.getElementById("open-modal");
const closeModalBtn = document.getElementById("close-modal");
const modal = document.getElementById("modal");
const scrollModulesBtn = document.getElementById("scroll-modules");
const alertCount = document.getElementById("alert-count");
const alertFeed = document.getElementById("alert-feed");

const floorButtons = Array.from(document.querySelectorAll("[data-floor]"));
const floorZones = Array.from(document.querySelectorAll("[data-floor-zone]"));

const floorTitle = document.getElementById("floor-title");
const floorStatus = document.getElementById("floor-status");
const metricEnergy = document.getElementById("metric-energy");
const metricTemp = document.getElementById("metric-temp");
const metricRisk = document.getElementById("metric-risk");

const floorData = {
  1: {
    status: "Normal load. Lighting is optimal. No critical equipment alerts.",
    energy: "58 kWh",
    temp: "23 C",
    risk: "Low",
  },
  2: {
    status: "Energy spike observed from HVAC zone A. AI recommends schedule tuning.",
    energy: "73 kWh",
    temp: "26 C",
    risk: "Medium",
  },
  3: {
    status: "Stable operation. Minor anomaly in elevator vibration trend.",
    energy: "61 kWh",
    temp: "24 C",
    risk: "Medium",
  },
  4: {
    status: "Cooling demand elevated due to meeting cluster occupancy.",
    energy: "68 kWh",
    temp: "25 C",
    risk: "Medium",
  },
  5: {
    status: "Equipment warning: AHU filter pressure above normal threshold.",
    energy: "71 kWh",
    temp: "24 C",
    risk: "High",
  },
};

const alerts = [
  "Floor 2 energy usage is 20% above average baseline.",
  "Elevator B vibration trend predicts maintenance need in 5 days.",
  "Chiller efficiency dropped by 8% during peak period.",
  "Lighting schedule mismatch detected after 9 PM in west block.",
  "Temperature variance anomaly detected on Floor 4 sensors.",
];

function applySavedTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light");
  }
}

function toggleTheme() {
  document.body.classList.toggle("light");
  localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
}

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function setupRevealAnimation() {
  const revealItems = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function drawChart() {
  const canvas = document.getElementById("energy-chart");
  const ctx = canvas.getContext("2d");
  const values = [54, 57, 60, 59, 65, 70, 67];
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const width = canvas.width;
  const height = canvas.height;
  const pad = 34;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(143, 193, 238, 0.26)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const y = pad + ((height - pad * 2) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
  }

  const maxVal = Math.max(...values) + 8;
  const minVal = Math.min(...values) - 6;
  const xStep = (width - pad * 2) / (values.length - 1);

  ctx.beginPath();
  values.forEach((value, index) => {
    const x = pad + xStep * index;
    const y = height - pad - ((value - minVal) / (maxVal - minVal)) * (height - pad * 2);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.strokeStyle = "#49b1ff";
  ctx.lineWidth = 3;
  ctx.stroke();

  values.forEach((value, index) => {
    const x = pad + xStep * index;
    const y = height - pad - ((value - minVal) / (maxVal - minVal)) * (height - pad * 2);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#1bd5aa";
    ctx.fill();

    ctx.fillStyle = "#95c3e8";
    ctx.font = "12px Outfit";
    ctx.fillText(labels[index], x - 11, height - 12);
    ctx.fillText(String(value), x - 10, y - 11);
  });
}

function renderAlerts() {
  const current = alerts.slice(0, 4);
  alertFeed.innerHTML = "";
  current.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    alertFeed.appendChild(li);
  });
  alertCount.textContent = String(current.length);
}

function rotateAlerts() {
  const first = alerts.shift();
  alerts.push(first);
  renderAlerts();
}

function updateFloor(floorNumber) {
  const info = floorData[floorNumber];
  floorTitle.textContent = `Floor ${floorNumber} Status`;
  floorStatus.textContent = info.status;
  metricEnergy.textContent = info.energy;
  metricTemp.textContent = info.temp;
  metricRisk.textContent = info.risk;

  floorButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.floor) === floorNumber);
  });

  floorZones.forEach((zone) => {
    zone.classList.toggle("active", Number(zone.dataset.floorZone) === floorNumber);
  });
}

applySavedTheme();
setupRevealAnimation();
drawChart();
renderAlerts();

themeToggle.addEventListener("click", toggleTheme);
openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);

scrollModulesBtn.addEventListener("click", () => {
  document.getElementById("modules").scrollIntoView({ behavior: "smooth" });
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

floorButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    updateFloor(Number(btn.dataset.floor));
  });
});

setInterval(rotateAlerts, 4200);
