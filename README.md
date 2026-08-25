# Vehicle Telemetry Dashboard

A static, dark automotive-themed dashboard that visualizes simulated vehicle telemetry — speed, GPS location, engine temperature, fuel level, battery voltage, and alerts — built with plain HTML/CSS/JS and a real Leaflet map. Includes a Playwright end-to-end test suite.

## Features

- Live KPI cards: speed, fuel capacity, engine temperature, battery voltage
- Real-time Leaflet map with a moving vehicle marker (OpenStreetMap tiles, dark-themed)
- Secondary metrics: odometer, trip distance, tire pressure, engine status
- Threshold-based alerts feed (normal / warning / critical)
- Fully responsive layout (desktop, tablet, mobile)
- Playwright test suite covering rendering, live updates, and data validity

## Project Structure

```
vehicle-telemetry-dashboard/
├── index.html              # Dashboard markup and widget layout
├── styles.css               # Dark automotive design system and responsive layout
├── app.js                    # Mock telemetry engine, DOM updates, Leaflet map logic
├── plan.md                   # Original design/build plan
├── playwright.config.ts      # Playwright test configuration and browser projects
├── package.json               # npm scripts and dependencies
└── tests/
    └── dashboard.spec.ts      # End-to-end test cases
```

## System Flow

```mermaid
flowchart TD
    A[Page load: index.html] --> B[DOMContentLoaded fires]
    B --> C[cacheDom: bind DOM element references once]
    B --> D[initMap: create Leaflet map + marker]
    C --> E[render: paint initial mock state]
    D --> E
    E --> F[setInterval tick every 3s]
    F --> G[stepTelemetry: random-walk new values within METRIC_RANGES]
    G --> H[classify: compare each metric to warning/critical thresholds]
    H --> I[render: update KPI text, bars, map marker position]
    H --> J[evaluateAlert: push new alert if status changed]
    I --> F
    J --> F
```

1. **Load** — the browser loads `index.html`, which pulls in Leaflet (CDN) and `app.js`.
2. **Initialize** — on `DOMContentLoaded`, DOM element references are cached, the Leaflet map is created centered on the mock vehicle position, and the dashboard renders its first frame.
3. **Simulate** — every 3 seconds, `stepTelemetry()` advances each metric with a bounded random walk (speed, fuel, engine temp, battery, GPS coordinates, odometer, trip, tire pressure).
4. **Classify** — each metric is compared against its `METRIC_RANGES` thresholds to determine a `normal` / `warning` / `critical` status.
5. **Render** — the DOM is updated (only when values actually change) and the Leaflet marker pans to the new coordinates.
6. **Alert** — when a metric crosses into `warning` or `critical`, a new entry is pushed to the alerts feed (capped at 5 entries).

## Getting Started

```bash
# Install dependencies
npm install

# Serve and open the dashboard
npx http-server . -p 8080 -c-1 -s
# then open http://127.0.0.1:8080
```

## Running Tests

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run the full test suite (uses local Edge by default)
npx playwright test --project=msedge-local

# View the HTML report
npx playwright show-report
```

Test artifacts (screenshots, videos, JSON/HTML reports) are written to `test-results/` and `playwright-report/`.

## Notes

- All telemetry is simulated client-side (`app.js`); there is no backend or real vehicle data source.
- The map uses free OpenStreetMap tiles via Leaflet with a CSS filter for the dark theme.
