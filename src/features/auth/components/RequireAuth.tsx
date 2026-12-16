import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router';
import { Spinner } from '@/shared/components';
import { selectCurrentUser, selectSessionStatus } from '../model/selectors';

/** Route guard: renders children only for a signed-in user, otherwise redirects to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useSelector(selectCurrentUser);
  const sessionStatus = useSelector(selectSessionStatus);
  const location = useLocation();

  if (sessionStatus === 'idle' || sessionStatus === 'loading') {
    return (
      <div className="fullscreen-center">
        <Spinner label="Restoring session…" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
