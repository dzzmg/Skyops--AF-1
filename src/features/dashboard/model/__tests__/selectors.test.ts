import { describe, expect, it } from 'vitest';
import { makeAircraft, makeFlight } from '@/test/fixtures';
import { fetchFlights, flightsReducer } from '@/features/flights';
import { fetchAircraft, fleetReducer } from '@/features/fleet';
import { selectDelayMinutesByCause, selectOpsKpis } from '../selectors';

/** Builds state from the public reducers of flights and fleet; the dashboard owns no state. */
function storeWith() {
  const flights = flightsReducer(
    undefined,
    fetchFlights.fulfilled(
      {
        asOf: '2026-12-12T12:00:00Z',
        flights: [
          makeFlight({ id: 'a', status: 'LANDED' }),
          makeFlight({ id: 'b', status: 'EN_ROUTE', delayMinutes: 40, delayCause: 'WEATHER' }),
          makeFlight({ id: 'c', status: 'DELAYED', delayMinutes: 20, delayCause: 'ATC' }),
          makeFlight({ id: 'd', status: 'CANCELLED' }),
        ],
      },
      'r',
    ),
  );
  const fleet = fleetReducer(undefined, fetchAircraft.fulfilled([makeAircraft(), makeAircraft({ registration: 'SX-SKB', status: 'GROUNDED' })], 'r'));
  return { getState: () => ({ flights, fleet }) };
}

describe('dashboard selectors (derived from flights + fleet modules)', () => {
  it('computes operational KPIs', () => {
    const k = selectOpsKpis(storeWith().getState());
    expect(k.totalFlights).toBe(4);
    expect(k.airborne).toBe(1);
    expect(k.delayed).toBe(1);
    expect(k.cancelled).toBe(1);
    expect(k.onTimeRate).toBeCloseTo(1 / 3); // only "a" of the 3 operated flights is within 15 min
    expect(k.averageDelay).toBe(30);
    expect(k.fleetGrounded).toBe(1);
  });

  it('sums delay minutes by cause, largest first', () => {
    expect(selectDelayMinutesByCause(storeWith().getState()).map((d) => [d.key, d.value])).toEqual([
      ['WEATHER', 40],
      ['ATC', 20],
    ]);
  });
});
