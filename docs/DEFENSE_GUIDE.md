# Oral defense guide (5–7 minutes)

Use this to prepare. Open each file mentioned and make sure you can explain it in your own words.

## Suggested structure

| Minute | What to show | Where |
| --- | --- | --- |
| 0:00–1:00 | The problem: airline ops console, 7 modules, 2 roles | README, login screen |
| 1:00–2:30 | Architecture: 4 layers, feature folders, public `index.ts`, ESLint boundaries | `docs/architecture.png`, `src/features/flights/` |
| 2:30–4:30 | Live demo: ground an aircraft → flights delayed + alert + dashboard tile | Fleet page → Flights → bell |
| 4:30–5:30 | Async states: turn on "Simulate unreliable network", show banner + retry | Settings, Flights |
| 5:30–7:00 | Trade-offs and what you would change at scale | Report section 6 |

## Files to know by heart

1. `src/app/store.ts`: how feature reducers are combined, and why sign-out resets state.
2. `src/app/listeners.ts`: cross-feature coordination (the key idea of the project).
3. `src/features/flights/model/flightsSlice.ts`: async thunk, `condition`, first-load vs refresh states.
4. `src/features/flights/containers/FlightBoardPage.tsx` vs `components/FlightTable.tsx`: container vs presenter.
5. `src/features/settings/context/SettingsContext.tsx`: why Context here and not Redux.
6. `src/core/api/apiClient.ts`: single HTTP gateway, error normalisation, 401 handling.
7. `eslint.config.js`: how the boundaries are enforced.

## Likely questions and short answers

**Why a feature-based structure instead of folders by type (components/, reducers/, services/)?**
Everything about one capability lives together. A team can change "fleet" without touching other folders. Removing a feature means deleting one folder and one line in `store.ts` and `router.tsx`. With type-based folders, every feature is spread across the whole tree.

**How do you prevent features from depending on each other?**
Each feature exposes only `index.ts`. ESLint forbids deep imports (`@/features/x/...`) and forbids `shared/` and `core/` from importing features. Reactions between features are declared in one place, `app/listeners.ts`.

**Dashboard imports from flights and fleet. Isn't that coupling?**
It is a deliberate, read-only dependency on their *public selectors*, with no internal files and no writes. The graph stays acyclic: nothing depends on the dashboard. If flights changed its internal state shape, only its selectors would change, not the dashboard.

**Why Redux Toolkit and also Context?**
Redux holds shared domain data that changes asynchronously and must be traceable: flights, fleet, alerts, session. Context holds UI preferences that rarely change and need no middleware. Putting the theme in Redux would add boilerplate for no benefit. Putting flights in Context would re-render every consumer on each 5-second poll and give no devtools or middleware.

**How are loading, success and error handled?**
Every collection has `status` (`idle/loading/succeeded/failed`) and `error`. `AsyncBoundary` renders the spinner, the error with Retry, or the content. Flights also separate the first load from background refreshes: if a poll fails, old data stays on screen with a warning banner (`refreshError`).

**How do you guarantee predictable updates?**
Only reducers change state, and only in response to actions. Thunks have a `condition`, so two fetches never race. Mutations track `pendingIds`, so a button cannot be clicked twice. The server response is the source of truth after each mutation.

**What is the Container/Presenter pattern here?**
Containers (`containers/`) read the store and dispatch. Presenters (`components/`) receive props and call callbacks. `FlightTable` has a test that renders it with no store at all.

**What are the scalability problems of your approach?**
- One big bundle (about 0.9 MB) → add route-level lazy loading.
- Hand-written thunks per endpoint → RTK Query would add caching and deduplication.
- Polling every 5 s does not scale to thousands of flights → WebSockets or Server-Sent Events.
- `listeners.ts` can grow into a "god file" → split it per domain event.
- Many teams on one repo → enforce boundaries with Nx or a monorepo, or move to micro-frontends.

**Why a mock API?**
The assignment allows a mock. MSW intercepts real `fetch` calls at the network level, so the frontend code is exactly what it would be against a real backend. Setting `VITE_USE_MOCKS=false` switches to a real `/api`.

**What does the ×20 clock do?**
The mock backend accelerates time, so flights depart and land within minutes. It is part of the backend simulation only. The frontend just displays the `asOf` time the server returns.
