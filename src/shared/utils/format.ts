export type TimeMode = 'UTC' | 'LOCAL';

const pad = (n: number) => String(n).padStart(2, '0');

/** Formats an ISO timestamp as HH:MM, in UTC ("14:05Z") or browser-local time. */
export function formatTime(iso: string | null | undefined, mode: TimeMode = 'UTC'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return mode === 'UTC'
    ? `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}Z`
    : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 135 -> "2h 15m" */
export function formatDuration(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}m`;
  return rest === 0 ? `${h}h` : `${h}h ${rest}m`;
}

/** Relative time such as "3 min ago". */
export function formatRelative(iso: string, now: number = Date.now()): string {
  const diffMin = Math.round((now - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export function formatPercent(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(digits)}%`;
}
