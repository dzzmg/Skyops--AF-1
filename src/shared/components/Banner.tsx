import type { ReactNode } from 'react';

export function Banner({ tone = 'warning', children }: { tone?: 'info' | 'warning' | 'danger'; children: ReactNode }) {
  return (
    <div className={`banner banner--${tone}`} role="status">
      {children}
    </div>
  );
}
