import type { ReactNode } from 'react';
import type { AsyncStatus } from '../types';
import { Spinner } from './Spinner';
import { ErrorState } from './ErrorState';

interface AsyncBoundaryProps {
  status: AsyncStatus;
  error: string | null;
  onRetry?: () => void;
  loadingLabel?: string;
  children: ReactNode;
}

/**
 * Renders the right view for each async state: spinner while loading,
 * an error with retry on failure, and the children once data is ready.
 * Every feature uses it, so loading/error handling looks and behaves the same everywhere.
 */
export function AsyncBoundary({ status, error, onRetry, loadingLabel, children }: AsyncBoundaryProps) {
  if (status === 'idle' || status === 'loading') return <Spinner label={loadingLabel} />;
  if (status === 'failed') return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />;
  return <>{children}</>;
}
