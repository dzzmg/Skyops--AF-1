import { useCallback, useState } from 'react';

/** useState that is persisted in localStorage under `key`. */
export function useLocalStorage<T extends object>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* storage may be unavailable (private mode) – keep in memory */
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update];
}
