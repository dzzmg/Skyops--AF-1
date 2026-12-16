import { useEffect } from 'react';
import { useSettings } from '@/features/settings';
import { setMockFailureRate } from '@/mocks/config';

/** Connects the "simulate unreliable network" setting to the mock backend. */
export function MockBridge() {
  const { settings } = useSettings();
  useEffect(() => {
    setMockFailureRate(settings.simulateFailures ? 0.3 : 0);
  }, [settings.simulateFailures]);
  return null;
}
