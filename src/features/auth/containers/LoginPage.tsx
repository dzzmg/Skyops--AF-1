import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/LoginForm';

/** Container: connects the LoginForm presenter to the auth state. */
export function LoginPage() {
  const { user, loginStatus, loginError, signIn } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (user) return <Navigate to={from} replace />;

  return (
    <div className="login">
      <div className="login__panel">
        <div className="brand brand--lg">
          <span className="brand__mark" aria-hidden="true">✈</span>
          <span>SkyOps</span>
        </div>
        <p className="muted">Operations control centre · Skyline Aero</p>
        <LoginForm submitting={loginStatus === 'loading'} error={loginError} onSubmit={signIn} />
        <div className="login__hint">
          <strong>Demo accounts</strong> (password <code>skyops123</code>)
          <br />
          dispatcher@skyops.test — full control
          <br />
          pilot@skyops.test — read-only
        </div>
      </div>
    </div>
  );
}
