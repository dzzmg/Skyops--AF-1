import { NavLink, Outlet } from 'react-router';
import { formatTime } from '@/shared/utils';
import { useAuth } from '@/features/auth';
import { selectFlightsAsOf } from '@/features/flights';
import { NotificationBell } from '@/features/notifications';
import { useSettings } from '@/features/settings';
import { TIME_SCALE } from '@/mocks/config';
import { useAppSelector } from './hooks';
import { LiveDataSync } from './LiveDataSync';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'M3 13h8V3H3zm0 8h8v-6H3zm10 0h8V11h-8zm0-18v6h8V3z' },
  { to: '/flights', label: 'Flights', icon: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z' },
  { to: '/map', label: 'Live map', icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-3.6A15.7 15.7 0 0 0 8.1 8zM12 20a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6a15.7 15.7 0 0 0 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z' },
  { to: '/fleet', label: 'Fleet', icon: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z' },
  { to: '/notifications', label: 'Alerts', icon: 'M12 3a6 6 0 0 0-6 6v3.6L4.3 15.4A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6zm0 18a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 21z' },
  { to: '/settings', label: 'Settings', icon: 'M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1L11 21h4l.4-2.9a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z' },
];

/**
 * Application shell. Lives in the app layer because it composes several features
 * (auth user menu, notification bell, live clock) that must not import each other.
 */
export function AppLayout() {
  const { user, signOut } = useAuth();
  const asOf = useAppSelector(selectFlightsAsOf);
  const { settings } = useSettings();

  return (
    <div className="shell">
      <LiveDataSync />
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">✈</span>
          <span>SkyOps</span>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d={n.icon} fill="currentColor" />
              </svg>
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__foot muted">Skyline Aero · OCC</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="clock" title="Operations clock (mock backend runs accelerated)">
            <span className="clock__dot" aria-hidden="true" />
            <span className="mono clock__time">{asOf ? formatTime(asOf, settings.timeMode) : '--:--'}</span>
            <span className="clock__label">{settings.timeMode === 'UTC' ? 'UTC' : 'Local'} · sim ×{TIME_SCALE}</span>
          </div>
          <div className="topbar__right">
            <NotificationBell />
            {user && (
              <div className="user">
                <NavLink to="/profile" className="user__link">
                  <span className="avatar" aria-hidden="true">
                    {user.name
                      .split(' ')
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <span className="user__meta">
                    <span className="user__name">{user.name}</span>
                    <span className="user__role">{user.role === 'DISPATCHER' ? 'Dispatcher' : 'Pilot · read-only'}</span>
                  </span>
                </NavLink>
                <button className="link" onClick={signOut}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
