# Vehicle Telemetry Visualization — UI/UX Design Plan

## TL;DR
A modern, visually polished, static HTML/CSS (+ light JS) dashboard that visualizes vehicle telemetry — speed, location, temperature, and fuel capacity — with a strong emphasis on clean UI/UX: visual hierarchy, color-coded states, smooth micro-interactions, and responsive layout. No backend; mock/simulated data drives the visuals.

## Design Goals (UI/UX lens)
- Prioritize glanceability: the most critical metrics (speed, fuel, temp, alerts) are readable in under 2 seconds.
- Establish a clear visual hierarchy using size, color, and spacing rather than borders/lines alone.
- Use a consistent design system: one color palette, one type scale, one spacing scale, reused across every card.
- Use color purposefully — status colors (normal/warning/critical) must be the only saturated colors on the page.
- Design for calm, not clutter: generous whitespace, muted backgrounds, high-contrast key numbers.
- Motion should be subtle and purposeful (value transitions, hover states) — never distracting.

## 1. Define UX structure and information architecture
- Group metrics into logical zones: **Vehicle Status** (speed, engine state), **Location**, **Environment** (temperature), **Fuel/Energy**, **Alerts/Notifications**.
- Establish primary vs. secondary metrics: speed + fuel + alerts are primary (large, top-of-fold); odometer, tire pressure, trip data are secondary (smaller, lower section).
- Sketch a wireframe-level layout (header → hero KPI row → map/location panel → secondary metrics grid → alerts feed).
- Define empty/loading/error states for each widget (e.g., "GPS signal lost", "no data yet").

## 2. Establish the visual design system
- **Color palette**: dark automotive base (near-black/slate background, e.g. `#0b0e14`/`#12161f`), one brand accent (cyan/blue), and reserved semantic colors: green (normal), amber (warning), red (critical), blue (informational/GPS).
- **Typography**: one font family, clear type scale (e.g., 12/14/16/24/40px) — large numerals for KPI values, smaller labels in uppercase/muted tone.
- **Spacing scale**: consistent 4/8/16/24/32px rhythm for padding, gaps, and card margins.
- **Elevation**: subtle shadows or borders to separate cards from background without heavy skeuomorphism.
- **Iconography**: simple line icons for speed, fuel, temperature, location, battery.
- Document these tokens as CSS custom properties (`:root` variables) for consistency and easy theming.

## 3. Build the static HTML structure
- Semantic layout: `header`, `main`, `section` per widget group, `footer` (optional, e.g., last sync time).
- Widgets:
  - Speed gauge/card (large numeral + unit + trend indicator)
  - Fuel capacity card (progress ring or bar + percentage + range estimate)
  - Temperature card (engine/coolant, color-coded by threshold)
  - Location panel (coordinates, address text, embedded Leaflet map with live vehicle marker)
  - Alerts/notifications feed (list with severity icons)
  - Secondary metrics strip (odometer, trip distance, tire pressure, battery)
- Use accessible markup: `aria-label`s for icon-only elements, semantic headings per section.

## 4. Style with modern CSS (UI/UX-focused)
- CSS Grid for the overall dashboard layout; Flexbox within individual cards.
- Responsive breakpoints: desktop (multi-column grid), tablet (2-column), mobile (single column, stacked priority order).
- Use CSS custom properties for the full design system (colors, spacing, radius, shadows, font scale).
- Rounded corners and soft shadows for a modern card-based feel.
- Status-driven styling: conditional classes (`.status-normal`, `.status-warning`, `.status-critical`) that only change accent color/icon, not layout.
- Add smooth CSS transitions for value changes, hover states, and card focus/active states.
- Ensure color contrast meets accessibility standards (WCAG AA) for text and status indicators.

## 5. Add simulated telemetry behavior (JS)
- Mock data generator producing realistic, slowly-varying values for speed, fuel, temperature, and coordinates.
- Update loop (`setInterval`) refreshing DOM values and re-evaluating status thresholds (e.g., temp > 95°C = critical, fuel < 20% = warning).
- Animate value transitions (e.g., numeric count-up, gauge needle/arc movement) for a polished feel.
- Timestamp indicator showing "last updated X seconds ago".

## 6. Micro-interactions and polish
- Hover/focus states on cards (slight lift/shadow increase).
- Smooth color transitions when a metric crosses a status threshold.
- Optional: light/dark mode toggle to demonstrate design system flexibility.
- Alert feed: fade-in new alerts, dismiss/acknowledge interaction.

## 7. Verification and UX QA
- Visually verify hierarchy: primary metrics are immediately scannable without reading labels closely.
- Confirm status colors are used consistently and only for semantic meaning (not decoration).
- Test responsiveness at common breakpoints (1440px, 1024px, 768px, 375px).
- Check color contrast for text/background and status colors (WCAG AA minimum).
- Confirm animations are subtle and do not cause layout shift or distraction.
- Validate that mock data updates don't break layout (e.g., long location strings, 3-digit speeds).

## Relevant files (to be created during implementation)
- `index.html` — dashboard structure and widgets, includes Leaflet CSS/JS via CDN
- `styles.css` — dark automotive design tokens, layout, responsive rules, status theming, Leaflet dark tile/marker overrides
- `app.js` — mock telemetry generation, DOM updates, threshold/status logic, Leaflet map init and marker position updates

## Scope decision
Static front-end only — no backend, no database, no custom UI framework. Focus is on visual design quality (UI/UX) and simulated real-time feel using mock data, keeping the HTML/CSS implementation simple per the request. Leaflet.js is included solely for real map rendering.

## Confirmed design decisions
- **Theme**: Dark automotive-style dashboard — near-black/slate background, high-contrast white numerals, saturated accent only for status colors (green/amber/red) and one brand accent (e.g., cyan/blue).
- **Map**: Real map integration using **Leaflet.js** (open-source, no API key required) with OpenStreetMap tiles, showing a live-updating vehicle marker driven by the mock coordinate stream.
