import { createBrowserRouter } from 'react-router';
import { LoginPage, ProfilePage, RequireAuth } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { FlightBoardPage } from '@/features/flights';
import { FleetPage } from '@/features/fleet';
import { LiveMapPage } from '@/features/tracking';
import { NotificationsPage } from '@/features/notifications';
import { SettingsPage } from '@/features/settings';
import { AppLayout } from './AppLayout';
import { NotFound } from './NotFound';

/** Route table: maps URLs to the page containers exported by each feature. */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'flights', element: <FlightBoardPage /> },
      { path: 'map', element: <LiveMapPage /> },
      { path: 'fleet', element: <FleetPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
