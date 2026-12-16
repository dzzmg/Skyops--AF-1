import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router';
import { setUnauthorizedHandler } from '@/core';
import { loggedOut, restoreSession } from '@/features/auth';
import { SettingsProvider } from '@/features/settings';
import { makeStore } from './store';
import { router } from './router';
import { MockBridge } from './MockBridge';

/**
 * Composition root: creates the store, wires infrastructure callbacks
 * and nests the global providers (Redux for domain data, Context for UI settings).
 */
export function App() {
  const [store] = useState(makeStore);

  useEffect(() => {
    setUnauthorizedHandler(() => store.dispatch(loggedOut()));
    store.dispatch(restoreSession());
    return () => setUnauthorizedHandler(null);
  }, [store]);

  return (
    <Provider store={store}>
      <SettingsProvider>
        <MockBridge />
        <RouterProvider router={router} />
      </SettingsProvider>
    </Provider>
  );
}
