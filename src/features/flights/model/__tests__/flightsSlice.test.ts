import { describe, expect, it } from 'vitest';
import { makeFlight } from '@/test/fixtures';
import { fetchFlights, flightsReducer, initialFlightsState, updateFlight } from '../flightsSlice';
import { selectFilteredFlights } from '../selectors';

const response = { asOf: '2026-12-12T12:00:00.000Z', flights: [makeFlight(), makeFlight({ id: 'f2', flightNumber: 'SKX101', status: 'DELAYED', delayMinutes: 30 })] };

describe('flightsSlice – async state transitions', () => {
  it('goes idle → loading → succeeded on first load', () => {
    const loading = flightsReducer(initialFlightsState, fetchFlights.pending('r1'));
    expect(loading.status).toBe('loading');
    expect(loading.isFetching).toBe(true);

    const done = flightsReducer(loading, fetchFlights.fulfilled(response, 'r1'));
    expect(done.status).toBe('succeeded');
    expect(done.isFetching).toBe(false);
    expect(done.ids).toHaveLength(2);
    expect(done.asOf).toBe(response.asOf);
  });

  it('shows an error when the first load fails', () => {
    const loading = flightsReducer(initialFlightsState, fetchFlights.pending('r1'));
    const failed = flightsReducer(loading, fetchFlights.rejected(null, 'r1', undefined, 'Server down'));
    expect(failed.status).toBe('failed');
    expect(failed.error).toBe('Server down');
  });

  it('keeps old data and flags it as stale when a background refresh fails', () => {
    const loaded = flightsReducer(initialFlightsState, fetchFlights.fulfilled(response, 'r1'));
    const refreshing = flightsReducer(loaded, fetchFlights.pending('r2'));
    expect(refreshing.status).toBe('succeeded'); // no spinner during refresh
    const failed = flightsReducer(refreshing, fetchFlights.rejected(null, 'r2', undefined, 'Timeout'));
    expect(failed.status).toBe('succeeded');
    expect(failed.refreshError).toBe('Timeout');
    expect(failed.ids).toHaveLength(2);
  });

  it('tracks pending mutations per flight and applies the server result', () => {
    const loaded = flightsReducer(initialFlightsState, fetchFlights.fulfilled(response, 'r1'));
    const arg = { id: 'f1', change: { action: 'CANCEL' as const } };
    const pending = flightsReducer(loaded, updateFlight.pending('m1', arg));
    expect(pending.pendingIds.f1).toBe(true);
    const done = flightsReducer(pending, updateFlight.fulfilled(makeFlight({ status: 'CANCELLED' }), 'm1', arg));
    expect(done.pendingIds.f1).toBeUndefined();
    expect(done.entities.f1.status).toBe('CANCELLED');
  });
});

describe('selectFilteredFlights', () => {
  const state = { flights: flightsReducer(initialFlightsState, fetchFlights.fulfilled(response, 'r1')) };

  it('filters by status', () => {
    expect(selectFilteredFlights(state, { status: 'DELAYED', airport: 'ALL', query: '' }).map((f) => f.id)).toEqual(['f2']);
  });

  it('searches by flight number, case-insensitively', () => {
    expect(selectFilteredFlights(state, { status: 'ALL', airport: 'ALL', query: 'skx100' }).map((f) => f.id)).toEqual(['f1']);
  });

  it('is memoised for identical inputs', () => {
    const filter = { status: 'ALL' as const, airport: 'ALL', query: '' };
    expect(selectFilteredFlights(state, filter)).toBe(selectFilteredFlights(state, filter));
  });
});
