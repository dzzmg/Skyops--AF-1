# SkyOps · Airline Operations Control Center

A modular single-page application for the operations control centre of a fictional airline (**Skyline Aero**). Dispatchers monitor flights in real time, track aircraft on a live map, ground aircraft for maintenance and react to disruptions. Built with **React 19, TypeScript, Redux Toolkit and the Context API** on a **feature-based architecture**.

> Course assignment 1: *Design and implementation of a modular frontend application architecture* (LO1).

![Operations dashboard](docs/screenshots/dashboard.png)

## Features

| Module | What it does |
| --- | --- |
| **Auth & profile** | Sign-in with two roles (Dispatcher = full control, Pilot = read-only), session restore, editable profile |
| **Flight operations** | Live flight board with search and filters; delay (with cause), cancel and restore flights |
| **Fleet & maintenance** | Aircraft status and location; ground or release an aircraft; create and progress work orders |
| **Ops dashboard** | KPIs (on-time performance, airborne, delays, fleet availability) and charts |
| **Live tracking** | World map with aircraft moving along great-circle routes, flight details panel |
| **Notifications** | Ops alerts raised by events in other modules; bell with unread counter |
| **Settings** | Dark/light theme, knots/km/h, feet/metres, UTC/local time, network-failure simulation |

The mock backend runs an **accelerated operations clock (×20)**: one real minute is twenty operational minutes, so flights visibly board, depart, fly and land during a short demo.

## Quick start

Requirements: **Node.js 20+** and npm.

```bash
git clone <your-repo-url> skyops
cd skyops
npm install
npm run dev
```

Open http://localhost:5173 and sign in:

| Account | Password | Role |
| --- | --- | --- |
| `dispatcher@skyops.test` | `skyops123` | Dispatcher: can change operations |
| `pilot@skyops.test` | `skyops123` | Pilot: read-only |

No backend is needed. The REST API is served by **Mock Service Worker** inside the browser, so requests are visible in DevTools → Network like real HTTP calls.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit and integration tests (Vitest) |
| `npm run lint` | ESLint, including the architecture boundary rules |

To use a real backend instead of the mocks, start with `VITE_USE_MOCKS=false npm run dev`. The app then calls `/api/*` on the same origin.

## Suggested demo (5 minutes)

1. **Sign in** as the dispatcher. Point out the live ops clock and the dashboard KPIs.
2. **Live map**: click an aircraft to see altitude, speed and heading update every 5 seconds.
3. **Flights**: delay a flight by 30 minutes (Weather). An alert appears in the bell, and the dashboard's delay chart changes.
4. **Fleet**: ground an aircraft that is on the ground ("Bird strike inspection"). Then show that
   - the flight board marks its next flights *Delayed · Maintenance*,
   - the bell shows a critical alert,
   - the dashboard's "Fleet available" tile turns red.

   None of these modules imports another: they communicate through the store (see `src/app/listeners.ts`).
5. **Settings → Simulate unreliable network**: about 30% of requests now fail. The app keeps the last data with a warning banner, and actions show errors with retry. Switch it off again.
6. Sign out and sign in as **pilot**: every operation button is hidden (read-only role).

## Architecture in one picture

![Architecture diagram](docs/architecture.png)

```mermaid
flowchart TB
  subgraph APP["app/ · composition root"]
    store[store.ts] --- listeners[listeners.ts] --- router[router.tsx] --- sync[LiveDataSync]
  end
  subgraph FEATURES["features/ · independent modules (public API = index.ts)"]
    auth & flights & fleet & notifications & settings
    dashboard -. reads selectors .-> flights & fleet
    tracking -. reads selectors .-> flights
  end
  subgraph LOWER["shared/ + core/"]
    shared[shared: UI kit, hooks, utils]
    core[core: apiClient, ApiError]
  end
  APP --> FEATURES --> LOWER
  core -- "fetch /api/* (JSON)" --> msw[(mocks/ · Mock Service Worker)]
```

Full details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (project structure and rules) and the technical report.

## Project structure

```
src/
├── app/            Composition root: store, router, listeners, layout, live-data polling
├── core/           Infrastructure: the single HTTP client, API errors, token storage
├── shared/         Domain-free building blocks: UI components, hooks, utils, types
├── features/
│   ├── auth/           Login, session, profile, route guard
│   ├── flights/        Flight board and flight mutations
│   ├── fleet/          Aircraft, grounding, maintenance work orders
│   ├── notifications/  Ops alerts
│   ├── dashboard/      KPIs and charts (derived, owns no data)
│   ├── tracking/       Live map (derived, owns no data)
│   └── settings/       UI preferences (React Context)
├── mocks/          Mock REST API: handlers, schedule simulation, in-memory data
├── styles/         Global stylesheet and design tokens (CSS variables)
└── test/           Test setup and fixtures
```

Each feature follows the same internal layout:

```
features/flights/
├── api/            Data access: the only code that knows the endpoints
├── model/          Business logic: Redux slice, async thunks, memoised selectors, types
├── hooks/          Facade hooks for components (useFlights)
├── containers/     Smart components: connect state to presenters
├── components/     Presenters: pure UI driven by props
└── index.ts        Public API: the only file other modules may import
```

## Tech stack

React 19 · TypeScript (strict) · Vite · Redux Toolkit (slices, entity adapters, async thunks, listener middleware) · React Context · React Router · Recharts · d3-geo + world-atlas · Mock Service Worker · Vitest + Testing Library · ESLint.

## Tests

```bash
npm test
```

There are 23 tests in 7 files. They cover reducer state transitions (loading, success, error, stale data), memoised selectors, dashboard KPIs, cross-feature listeners, the polling hook, presenter components, and the backend simulation (no overlapping flights, maintenance holds).
