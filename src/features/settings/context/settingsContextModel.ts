import { createContext } from 'react';
import type { AltitudeUnit, SpeedUnit, TimeMode } from '@/shared/utils';

/**
 * UI preferences are kept in React Context, not Redux:
 * they change rarely, are only read by the UI, need no async logic,
 * and must persist in the browser. This is the "right tool for the job" split
 * between Context (UI preferences) and Redux (shared domain data).
 */
export interface Settings {
  theme: 'dark' | 'light';
  speedUnit: SpeedUnit;
  altitudeUnit: AltitudeUnit;
  timeMode: TimeMode;
  /** Demo option: the mock API randomly fails some requests. */
  simulateFailures: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  speedUnit: 'KT',
  altitudeUnit: 'FT',
  timeMode: 'UTC',
  simulateFailures: false,
};

export interface SettingsContextValue {
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const SettingsContext = createContext<SettingsContextValue | null>(null);
