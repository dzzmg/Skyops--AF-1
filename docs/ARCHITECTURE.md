# SkyOps — Architecture and project structure

![Architecture diagram](architecture.png)

## 1. Layers

The source is split into four layers. A layer may depend only on layers **below** it.

| Layer | Folder | Responsibility | May import |
| --- | --- | --- | --- |
| App (composition root) | `src/app` | Creates the store, defines routes, wires cross-feature reactions, owns the app shell and polling | everything |
| Features | `src/features/*` | One business capability each (flights, fleet, auth…) | `shared`, `core`, other features' **public API** only |
| Shared | `src/shared` | Domain-free UI components, hooks, utilities, types | nothing above it |
| Core | `src/core` | Infrastructure: HTTP client, API errors, token storage | `shared` types/utils |
| Mock backend | `src/mocks` | Simulated REST API (Mock Service Worker) | feature **types** only |

These rules are enforced by ESLint (`no-restricted-imports` in `eslint.config.js`):

- `@/features/<x>/<anything>` is forbidden everywhere. Import `@/features/<x>` (its `index.ts`) instead.
- `src/features/**` may not import `@/app`.
- `src/shared/**` and `src/core/**` may not import `@/features` or `@/app`.

## 2. Internal structure of a feature

Each feature separates **data access**, **business logic** and **UI**:

| Folder | Role | Example (flights) |
| --- | --- | --- |
| `api/` | Data access: endpoints and HTTP calls via `core/apiClient` | `flightsApi.getAll()`, `flightsApi.update()` |
| `model/` | Business logic and state: types, Redux slice, async thunks, memoised selectors | `flightsSlice.ts`, `selectFilteredFlights` |
| `hooks/` | Facade hooks that hide Redux from components | `useFlights()` |
| `containers/` | Smart components: read state, dispatch actions, pass props | `FlightBoardPage` |
| `components/` | Presenters: pure functions of props, no Redux, no HTTP | `FlightTable`, `FlightFilters`, `DelayForm` |
| `index.ts` | Public API: what other modules may use | reducer, thunks, selectors, types, page |

## 3. Component responsibilities and relationships

| Feature | Owns (state) | Public API used by others | Depends on |
| --- | --- | --- | --- |
| `auth` | `auth` slice: user, session, login/profile status | `RequireAuth`, `useAuth`, `selectCanOperate`, `loggedOut` | core, shared |
| `flights` | `flights` slice (entity adapter) | `selectAllFlights`, `selectAirborneFlights`, `useFlights`, `fetchFlights`, `updateFlight` | auth (permission selector), settings (time format) |
| `fleet` | `fleet` slice: aircraft + work orders | `selectAllAircraft`, `useFleet`, `groundAircraft`, `releaseAircraft` | auth (permission selector) |
| `notifications` | `notifications` slice | `notificationAdded`, `NotificationBell` | core, shared |
| `settings` | `SettingsContext` (localStorage) | `SettingsProvider`, `useSettings` | shared |
| `dashboard` | nothing: derived | `DashboardPage` | flights, fleet, settings (read-only) |
| `tracking` | nothing: derived | `LiveMapPage` | flights, settings (read-only) |

The dependency graph between features is **acyclic**. No feature depends on `dashboard`, `tracking` or `notifications`.

## 4. State management

| Kind of state | Where it lives | Why |
| --- | --- | --- |
| Shared domain data (flights, fleet, alerts, session) | **Redux Toolkit** store | Shared by many screens, changed asynchronously, needs predictable and traceable updates |
| UI preferences (theme, units, time mode) | **React Context** (`SettingsContext`) | Read-only for most of the UI, rarely changes, persisted in the browser, no async logic |
| Local UI state (open dialog, filter inputs, selected row) | `useState` in containers | Only one component cares |
| Derived data (KPIs, filtered lists, chart series) | Memoised selectors (`createSelector`) | Never stored twice, recomputed only when inputs change |

Every remote collection uses the same async state shape: `status: 'idle' | 'loading' | 'succeeded' | 'failed'` plus `error`. Flights also track `isFetching` and `refreshError`, which separate *first load* (spinner) from *background refresh* (keep data, show a banner).

## 5. Data flow

```
User click ─▶ container ─▶ dispatch(thunk) ─▶ feature api/ ─▶ core/apiClient ─▶ fetch /api/*
                                                                                  │
   UI re-renders ◀─ selectors ◀─ slice reducer ◀─ thunk.fulfilled / rejected ◀───┘
                                       │
                                       └─▶ app/listeners.ts ─▶ actions on OTHER features
```

### Cross-feature communication

Features never call each other. Coordination is declared once in `src/app/listeners.ts` with RTK listener middleware:

| Event | Reaction |
| --- | --- |
| `fleet/groundAircraft.fulfilled` | critical alert + `flights/fetchFlights` (held flights appear) |
| `fleet/releaseAircraft.fulfilled` | info alert + refresh flights |
| `flights/updateFlight.fulfilled` | warning/critical alert + refresh flights and fleet (knock-on delays) |
| `flights/fetchFlights.fulfilled` | compares with the previous state; raises "landed" alerts |
| `fleet/createWorkOrder.fulfilled` (AOG/HIGH) | alert |
| any operator action `rejected` | "Action failed" alert |
| `auth/loggedOut` | root reducer wipes all operational state |

## 6. REST API contract (served by the mock)

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | `{email, password}` → `{token, user}` |
| GET / PUT | `/api/me` | current user / update profile |
| GET | `/api/flights` | `{asOf, flights[]}`, with live status and position |
| PATCH | `/api/flights/:id` | `{action: 'DELAY', minutes, cause}` \| `{action: 'CANCEL'}` \| `{action: 'RESTORE'}` |
| GET | `/api/aircraft` | fleet with location and status |
| POST | `/api/aircraft/:reg/ground` | `{reason}`; 409 if airborne |
| POST | `/api/aircraft/:reg/release` | return to service |
| GET / POST | `/api/work-orders` | list / create |
| PATCH | `/api/work-orders/:id` | `{status}` |
| GET | `/api/notifications` | seeded alerts |

Errors: `401` session expired (the app signs out), `403` pilot attempting a change, `409` conflict (flight already departed), `422` validation, `503` simulated outage.

## 7. Full file tree

```
src/
├── main.tsx                       Starts MSW, renders <App/>
├── app/
│   ├── App.tsx                    Providers (Redux, Settings), 401 handler, session restore
│   ├── AppLayout.tsx              Shell: sidebar, ops clock, bell, user menu
│   ├── LiveDataSync.tsx           Polling of flights (5 s) and fleet (15 s)
│   ├── MockBridge.tsx             Settings → mock failure rate
│   ├── NotFound.tsx
│   ├── hooks.ts                   Typed useAppDispatch / useAppSelector
│   ├── listenerMiddleware.ts      Typed listener middleware
│   ├── listeners.ts               Cross-feature event rules
│   ├── router.tsx                 Route table
│   └── store.ts                   Root reducer, makeStore()
├── core/api/                      apiClient.ts, ApiError.ts, tokenStorage.ts
├── shared/
│   ├── components/                AsyncBoundary, Badge, Banner, Button, Card, Dialog,
│   │                              EmptyState, ErrorState, PageHeader, Spinner, StatCard
│   ├── hooks/                     usePolling, useDebounce, useLocalStorage
│   ├── types/                     AsyncStatus
│   └── utils/                     errors, format (time), units, geo (great circle)
├── features/
│   ├── auth/          api/ model/ hooks/ components/ containers/ index.ts
│   ├── flights/       api/ model/ hooks/ components/ containers/ index.ts
│   ├── fleet/         api/ model/ hooks/ components/ containers/ index.ts
│   ├── notifications/ api/ model/ components/ containers/ index.ts
│   ├── settings/      context/ components/ containers/ index.ts
│   ├── dashboard/     model/ components/ containers/ index.ts
│   └── tracking/      model/ components/ containers/ index.ts
├── mocks/             browser.ts, handlers.ts, simulation.ts, db.ts, data.ts, config.ts
├── styles/global.css  Design tokens (CSS variables) for dark and light themes
└── test/              setup.ts, fixtures.ts
```
