import { useEffect, useRef } from 'react';

/**
 * Calls `callback` immediately and then every `intervalMs` while `enabled`.
 * The latest callback is kept in a ref, so changing it does not restart the timer.
 * Polling pauses while the browser tab is hidden, to save requests.
 */
export function usePolling(callback: () => void, intervalMs: number, enabled = true): void {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;
    const tick = () => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') saved.current();
    };
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
}
