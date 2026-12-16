import { useCallback, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useLocalStorage } from '@/shared/hooks';
import { DEFAULT_SETTINGS, SettingsContext } from './settingsContextModel';
import type { Settings } from './settingsContextModel';

/** Provides UI preferences to the whole tree and persists them in localStorage. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<Settings>('skyops.settings', DEFAULT_SETTINGS);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const update = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((prev) => ({ ...prev, [key]: value })),
    [setSettings],
  );
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), [setSettings]);

  // Memoised so consumers re-render only when settings really change.
  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
