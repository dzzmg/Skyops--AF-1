import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { UnknownAction } from '@reduxjs/toolkit';
import { authReducer, loggedOut } from '@/features/auth';
import { flightsReducer } from '@/features/flights';
import { fleetReducer } from '@/features/fleet';
import { notificationsReducer } from '@/features/notifications';
import { listenerMiddleware } from './listenerMiddleware';
import { registerOpsListeners } from './listeners';

/**
 * The global store is assembled here from the reducers each feature exports.
 * Adding a feature = adding one line below; no feature knows about the others.
 */
const appReducer = combineReducers({
  auth: authReducer,
  flights: flightsReducer,
  fleet: fleetReducer,
  notifications: notificationsReducer,
});

export type RootState = ReturnType<typeof appReducer>;

/** Signing out wipes all operational data, so the next user starts clean. */
const rootReducer: typeof appReducer = (state, action: UnknownAction) => appReducer(loggedOut.match(action) ? undefined : state, action);

export function makeStore(preloadedState?: Partial<RootState>) {
  registerOpsListeners();
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
