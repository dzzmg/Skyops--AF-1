import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, makeAircraft, makeFlight } from '@/test/fixtures';
import { makeStore } from '../store';
import { fetchFlights, updateFlight } from '@/features/flights';
import { groundAircraft } from '@/features/fleet';
import { selectAllNotifications } from '@/features/notifications';
import { loggedOut } from '@/features/auth';

/**
 * These tests prove that independent features communicate ONLY through the store:
 * the fleet module grounds an aircraft, and – without importing each other –
 * the flights module reloads and the notifications module raises an alert.
 */
describe('cross-feature coordination (app listeners)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('grounding an aircraft raises a critical alert and reloads flights', async () => {
    const held = makeFlight({ status: 'DELAYED', delayMinutes: 60, delayCause: 'MAINTENANCE' });
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ asOf: '2026-12-12T12:00:00Z', flights: [held] }));
    vi.stubGlobal('fetch', fetchMock);

    const store = makeStore();
    store.dispatch(groundAircraft.fulfilled(makeAircraft({ status: 'GROUNDED' }), 'r', { registration: 'SX-SKA', reason: 'Bird strike' }));

    const alerts = selectAllNotifications(store.getState());
    expect(alerts[0]).toMatchObject({ severity: 'CRITICAL', title: 'SX-SKA grounded' });

    await vi.waitFor(() => expect(store.getState().flights.entities.f1?.delayCause).toBe('MAINTENANCE'));
    expect(fetchMock).toHaveBeenCalledWith('/api/flights', expect.anything());
  });

  it('a dispatcher delay produces a warning alert', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ asOf: 'x', flights: [] })));
    const store = makeStore();
    const arg = { id: 'f1', change: { action: 'DELAY' as const, minutes: 30, cause: 'WEATHER' as const } };
    store.dispatch(updateFlight.fulfilled(makeFlight({ delayMinutes: 30 }), 'r', arg));
    expect(selectAllNotifications(store.getState())[0]).toMatchObject({ severity: 'WARNING', title: 'SKX100 LHR→JFK delayed' });
  });

  it('detects landings between two polls', () => {
    const store = makeStore();
    store.dispatch(fetchFlights.fulfilled({ asOf: 't1', flights: [makeFlight({ status: 'EN_ROUTE' })] }, 'r1'));
    expect(selectAllNotifications(store.getState())).toHaveLength(0);
    store.dispatch(fetchFlights.fulfilled({ asOf: 't2', flights: [makeFlight({ status: 'LANDED' })] }, 'r2'));
    expect(selectAllNotifications(store.getState())[0].title).toBe('SKX100 landed in New York');
  });

  it('signing out wipes operational data', () => {
    const store = makeStore();
    store.dispatch(fetchFlights.fulfilled({ asOf: 't1', flights: [makeFlight()] }, 'r1'));
    store.dispatch(loggedOut());
    expect(store.getState().flights.ids).toHaveLength(0);
    expect(store.getState().flights.status).toBe('idle');
  });
});
