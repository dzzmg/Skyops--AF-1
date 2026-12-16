import { describe, expect, it } from 'vitest';
import { aircraft, simNow } from '../db';
import { computeAircraft, computeFlights } from '../simulation';

describe('mock backend simulation', () => {
  it('produces airborne flights with positions and consistent times', () => {
    const now = simNow();
    const flights = computeFlights(now);
    expect(flights.length).toBeGreaterThan(30);
    for (const f of flights) {
      expect(Date.parse(f.estimatedArrival)).toBeGreaterThan(Date.parse(f.estimatedDeparture));
      expect(f.position !== null).toBe(f.status === 'EN_ROUTE');
    }
  });

  it('never schedules one aircraft on two overlapping flights', () => {
    const flights = computeFlights(simNow()).filter((f) => f.status !== 'CANCELLED');
    for (const ac of aircraft) {
      const own = flights.filter((f) => f.aircraftReg === ac.registration).sort((a, b) => a.estimatedDeparture.localeCompare(b.estimatedDeparture));
      for (let i = 1; i < own.length; i++) {
        expect(Date.parse(own[i].estimatedDeparture)).toBeGreaterThanOrEqual(Date.parse(own[i - 1].estimatedArrival));
      }
    }
  });

  it('grounding an aircraft holds its pending flights with a maintenance delay', () => {
    const now = simNow();
    const target = computeAircraft(now).find((a) => a.currentFlight === null)!;
    const record = aircraft.find((a) => a.registration === target.registration)!;
    record.groundedAt = now;
    const held = computeFlights(now).filter((f) => f.aircraftReg === target.registration && Date.parse(f.estimatedDeparture) > now && f.status !== 'CANCELLED');
    // The next departure cannot leave before the 3-hour repair window ends…
    expect(held[0].delayMinutes).toBeGreaterThan(0);
    expect(Date.parse(held[0].estimatedDeparture)).toBeGreaterThanOrEqual(now + 180 * 60_000);
    // …and every flight pushed back by the hold is attributed to maintenance.
    for (const f of held.filter((x) => x.delayMinutes > 0)) expect(f.delayCause).toBe('MAINTENANCE');
    record.groundedAt = null;
  });
});
