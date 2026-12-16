import { useCallback, useEffect } from 'react';
import { usePolling } from '@/shared/hooks';
import { fetchFlights } from '@/features/flights';
import { fetchAircraft, fetchWorkOrders } from '@/features/fleet';
import { fetchNotifications } from '@/features/notifications';
import { useAppDispatch } from './hooks';

const FLIGHTS_POLL_MS = 5_000;
const FLEET_POLL_MS = 15_000;

/**
 * Keeps operational data live while a user is signed in.
 * One place owns polling, so pages never start duplicate timers.
 */
export function LiveDataSync() {
  const dispatch = useAppDispatch();
  const pollFlights = useCallback(() => dispatch(fetchFlights()), [dispatch]);
  const pollFleet = useCallback(() => dispatch(fetchAircraft()), [dispatch]);

  usePolling(pollFlights, FLIGHTS_POLL_MS);
  usePolling(pollFleet, FLEET_POLL_MS);

  useEffect(() => {
    dispatch(fetchWorkOrders());
    dispatch(fetchNotifications());
  }, [dispatch]);

  return null;
}
