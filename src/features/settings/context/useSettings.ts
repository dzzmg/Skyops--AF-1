import { useContext } from 'react';
import { SettingsContext } from './settingsContextModel';
import type { SettingsContextValue } from './settingsContextModel';

/** Reusable hook: read and change UI preferences from any component. */
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
