// Mock telemetry state — swap this data provider for a real API/WebSocket later.
const state = {
  speed: 62,
  fuel: 68,
  engineTemp: 84,
  battery: 12.6,
  lat: 37.7749,
  lon: -122.4194,
  odometer: 48213,
  trip: 12.4,
  tirePressure: 32,
  engineStatus: "Driving",
};

// Single source of truth for each metric's operating range and alert thresholds.
const METRIC_RANGES = {
  speed: { min: 0, max: 140, warning: 100, critical: 120 },
  fuel: { min: 0, max: 100, warning: 20, critical: 10, invert: true }, // lower is worse
  engineTemp: { min: 60, max: 115, warning: 95, critical: 105 },
  battery: { min: 10.5, max: 14.4, warning: 11.8, critical: 11.2, invert: true },
};

function classify(metric, value) {
  const t = METRIC_RANGES[metric];
  if (!t) return "normal";
  if (t.invert) {
    if (value <= t.critical) return "critical";
    if (value <= t.warning) return "warning";
    return "normal";
  }
  if (value >= t.critical) return "critical";
  if (value >= t.warning) return "warning";
  return "normal";
}

function normalizePercent(metric, value) {
  const { min, max } = METRIC_RANGES[metric];
  return ((value - min) / (max - min)) * 100;
}

function setBar(el, percent, status) {
  el.style.width = `${Math.max(0, Math.min(100, percent))}%`;
  el.classList.remove("status-warning", "status-critical");
  if (status === "warning") el.classList.add("status-warning");
  if (status === "critical") el.classList.add("status-critical");
}

// Skip a DOM write when the rendered string hasn't actually changed.
function setText(el, value) {
  if (el.textContent !== value) el.textContent = value;
}

function pushAlert(text, severity) {
  const list = document.getElementById("alerts-list");
  const li = document.createElement("li");
  li.className = `alert-item alert-${severity}`;
  li.innerHTML = `<span class="alert-icon">●</span><span class="alert-text">${text}</span>`;
  list.prepend(li);
  while (list.children.length > 5) list.removeChild(list.lastChild);
}

let lastStatuses = { speed: "normal", fuel: "normal", engineTemp: "normal", battery: "normal" };

function evaluateAlert(metric, status, label) {
  if (status !== "normal" && lastStatuses[metric] !== status) {
    pushAlert(`${label} entered ${status} range`, status);
  }
  lastStatuses[metric] = status;
}

function randomWalk(value, delta, min, max) {
  const next = value + (Math.random() - 0.5) * delta;
  return Math.max(min, Math.min(max, next));
}

function stepTelemetry() {
  state.speed = randomWalk(state.speed, 12, METRIC_RANGES.speed.min, METRIC_RANGES.speed.max);
  state.fuel = randomWalk(state.fuel, 0.6, METRIC_RANGES.fuel.min, METRIC_RANGES.fuel.max);
  state.engineTemp = randomWalk(state.engineTemp, 3, METRIC_RANGES.engineTemp.min, METRIC_RANGES.engineTemp.max);
  state.battery = randomWalk(state.battery, 0.15, METRIC_RANGES.battery.min, METRIC_RANGES.battery.max);
  state.lat = randomWalk(state.lat, 0.0015, -90, 90);
  state.lon = randomWalk(state.lon, 0.0015, -180, 180);
  state.trip += state.speed / 3600; // km covered in this tick
  state.odometer += state.speed / 3600;
  state.tirePressure = randomWalk(state.tirePressure, 0.3, 28, 36);
  state.engineStatus = state.speed < 2 ? "Idle" : "Driving";
}

// Cached once at startup so render() never re-queries the DOM on each tick.
const dom = {};

function cacheDom() {
  [
    "speed-value", "speed-bar", "fuel-value", "fuel-bar", "fuel-range",
    "temp-value", "temp-bar", "battery-value", "battery-bar",
    "coords-value", "odometer-value", "trip-value", "tire-value",
    "engine-status", "gps-status", "last-sync",
  ].forEach((id) => { dom[id] = document.getElementById(id); });
}

// Minimum coordinate delta (degrees) worth re-panning the map for.
const MAP_PAN_EPSILON = 0.0003;
let lastPannedLat = null;
let lastPannedLon = null;

function render() {
  const speedStatus = classify("speed", state.speed);
  const fuelStatus = classify("fuel", state.fuel);
  const tempStatus = classify("engineTemp", state.engineTemp);
  const batteryStatus = classify("battery", state.battery);

  setText(dom["speed-value"], String(Math.round(state.speed)));
  setBar(dom["speed-bar"], normalizePercent("speed", state.speed), speedStatus);

  setText(dom["fuel-value"], String(Math.round(state.fuel)));
  setBar(dom["fuel-bar"], normalizePercent("fuel", state.fuel), fuelStatus);
  setText(dom["fuel-range"], `${Math.round(state.fuel * 5.2)} km range`);

  setText(dom["temp-value"], String(Math.round(state.engineTemp)));
  setBar(dom["temp-bar"], normalizePercent("engineTemp", state.engineTemp), tempStatus);

  setText(dom["battery-value"], state.battery.toFixed(1));
  setBar(dom["battery-bar"], normalizePercent("battery", state.battery), batteryStatus);

  setText(dom["coords-value"], `${state.lat.toFixed(5)}, ${state.lon.toFixed(5)}`);

  setText(dom["odometer-value"], Math.round(state.odometer).toLocaleString());
  setText(dom["trip-value"], state.trip.toFixed(1));
  setText(dom["tire-value"], String(Math.round(state.tirePressure)));
  setText(dom["engine-status"], state.engineStatus);

  dom["gps-status"].textContent = "GPS Locked";
  dom["gps-status"].className = "status-pill status-normal";

  evaluateAlert("speed", speedStatus, "Speed");
  evaluateAlert("fuel", fuelStatus, "Fuel level");
  evaluateAlert("engineTemp", tempStatus, "Engine temperature");
  evaluateAlert("battery", batteryStatus, "Battery voltage");

  dom["last-sync"].textContent = "Last updated just now";

  if (marker) {
    marker.setLatLng([state.lat, state.lon]);
    const moved =
      lastPannedLat === null ||
      Math.abs(state.lat - lastPannedLat) > MAP_PAN_EPSILON ||
      Math.abs(state.lon - lastPannedLon) > MAP_PAN_EPSILON;
    if (moved) {
      map.panTo([state.lat, state.lon], { animate: true });
      lastPannedLat = state.lat;
      lastPannedLon = state.lon;
    }
  }
}

// ---------- Leaflet map setup ----------
let map, marker;

function initMap() {
  map = L.map("map", {
    zoomControl: false,
    attributionControl: false,
  }).setView([state.lat, state.lon], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);

  marker = L.circleMarker([state.lat, state.lon], {
    radius: 8,
    color: "#37c7ff",
    fillColor: "#37c7ff",
    fillOpacity: 0.9,
    weight: 2,
  }).addTo(map);
}

function tick() {
  stepTelemetry();
  render();
}

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();
  initMap();
  render();
  setInterval(tick, 3000);
});
