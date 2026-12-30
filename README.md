# GramResQ — Rural Emergency Coordination Simulator

A village-focused replacement of the original RESQAI smart-city prototype. GramResQ models a fictional panchayat, five surrounding localities, blocked rural roads, response teams and relief shelters. It is a **training and portfolio demonstration**, not an emergency service, clinical triage system or real navigation/dispatch tool. No real calls, alerts or messages are sent.

**Live demo:** [Open GramResQ](https://tharun-gramresq.onrender.com) · [Health check](https://tharun-gramresq.onrender.com/health). Free, temporary memory-mode exercise; initial cold start may take time.

## Why rural?

Limited road connectivity and access isolation can change how a village coordinates a response. A team nearby on a map is not necessarily reachable; a closed crossing can make a longer road route necessary, or make the hamlet unreachable. GramResQ makes these constraints visible rather than using a city-centric straight-line estimate.

**LSDG/SDG alignment:** disaster-resilient villages and access to essential services (SDG 11 and 13; water and health scenarios touch SDG 6 and 3). This is intended alignment only; no verified impact, field deployment or accuracy claim.

## Workflows

- **Exercise report intake:** seven rural incident categories, locality, reported severity, impacted household count, access isolation and fictional notes.
- **Explainable rule-based prioritization:** type risk (2–4), severity (1/3/5), household count (1–3), access isolation (0/2). Sum gives low (<6), medium (6–8), high (9–11), critical (12+). No machine-learning model or validated clinical risk prediction.
- **Road-aware allocation:** Dijkstra shortest open-road path over a fictional undirected graph; compatible available team options ranked by synthetic km. Unreachable teams excluded. Human preview and confirmation; assignment revalidated on submission, path rechecked before marking in progress.
- **Status lifecycle:** reported → assigned → in progress → resolved. Release before start supported; resolution restores simulated team availability. Audit timeline records activity.
- **Relief shelters:** occupancy changes enforce configured capacity.
- **Rural design:** earthy palette, field/crossing map, localities, low-dependency responsive layout and no external font/map requests.
- **Isolated sandbox:** every browser exercise gets an opaque random token, session data isolated for one hour, reset available. No account creation or personal information requested.

All map geometry, locality names, household reports, capacity, route distances and resources are **invented** for this exercise. No live data, actual road directions, response ETA or operational emergency advice.

## Run locally

Node.js 22–24 and npm.

```bash
git clone https://github.com/Tharun-111/RESQAI.git
cd RESQAI
npm ci
npm test
npm run build
npm start
# Open http://localhost:5000
```

Default storage is memory, no configuration needed. On free hosting or process restart data can disappear. For an optional **local** MongoDB exercise store:
```bash
MONGODB_URI=mongodb://127.0.0.1:27017 MONGODB_DB=gramresq npm start
```
Mongo TTL and versioned compare-and-swap preserve session isolation and atomic mutations; actual Mongo integration requires a separately available database. Do not store real incident or personal data. Public deployment deliberately uses temporary memory mode; this is not production authentication or an operational service. Sessions are capped in memory, and access tokens are stored hashed on the server.

## Architecture

```text
React + Vite frontend  ── same-origin JSON API ── Express
                                                 │
                                             Domain rules
                                scoring / Dijkstra / state / shelter
                                                 │
                                Memory sessions OR MongoDB adapter
```

| Path | Purpose |
| --- | --- |
| frontend/src/ | Responsive rural exercise interface |
| backend/data/scenario.js | Fictional village network, teams and incidents |
| backend/domain.js | Validated priority, paths and lifecycle rules |
| backend/store.js | Expiring isolated sessions and optional Mongo adapter |
| backend/app.js | API routes, validation, static frontend |
| tests/ | Domain and live HTTP integration tests |

Routes: GET `/health`, GET `/api/catalog`, POST `/api/session`, GET `/api/state`, POST `/api/incidents`, GET `/api/incidents/:id/options`, POST `/api/incidents/:id/assign`, POST `/api/incidents/:id/status`, POST `/api/incidents/:id/release`, PATCH `/api/roads/:id`, PATCH `/api/shelters/:id`, POST `/api/reset`. Session data routes require the `x-exercise-token` header. No external dispatch endpoint.

## Limitations

- Reported severity and thresholds are illustrative; they must not be used for real triage.
- Graph is synthetic and static except manual road toggles. No weather feed, GPS, traffic, ETA, live routing or communication gateway.
- Optional Mongo store is for demo sessions, not an audited production deployment.
- Public free-tier demo may sleep or reset. Actual emergency service requires authorized local stakeholders, requirements review, privacy/security and operational validation.

Original smart-city version remains in Git history and branch `legacy-urban-v2`. The existing repository slug is retained to preserve old portfolio references.

## Verification

- 13 automated domain and real HTTP API tests covering validation, scoring, blocked links, route eligibility, team release, state transitions, shelter limits, session isolation and reset.
- Local production build succeeds and a real Chromium browser smoke exercise validates report entry, assignment confirmation, status flow, blocked links, shelter occupancy, reset and desktop/mobile layout. To repeat after building: `npx playwright install chromium`, then `node scripts/ui-smoke.mjs`. Optional `CHROMIUM_PATH` and `CHROMIUM_ARGS` environment variables support a preinstalled executable.
- Live Render deployment verified: health HTTP 200, production frontend bundle, isolated exercise sessions, simulated assignment and resolution, shelter update and reset. npm audit (runtime dependencies) returned zero vulnerabilities at release.
- No real Mongo instance was available for integration verification; memory mode is the tested deployment mode.
