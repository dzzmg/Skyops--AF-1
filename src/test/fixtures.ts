import type { Flight } from '@/features/flights';
import type { Aircraft } from '@/features/fleet';

const LHR = { code: 'LHR', icao: 'EGLL', city: 'London', lat: 51.47, lon: -0.45 };
const JFK = { code: 'JFK', icao: 'KJFK', city: 'New York', lat: 40.64, lon: -73.78 };

export function makeFlight(overrides: Partial<Flight> = {}): Flight {
  return {
    id: 'f1',
    flightNumber: 'SKX100',
    origin: LHR,
    destination: JFK,
    aircraftReg: 'SX-SKA',
    aircraftType: 'Airbus A350-900',
    captain: 'Capt. Test',
    scheduledDeparture: '2026-12-12T10:00:00.000Z',
    scheduledArrival: '2026-12-12T18:00:00.000Z',
    estimatedDeparture: '2026-12-12T10:00:00.000Z',
    estimatedArrival: '2026-12-12T18:00:00.000Z',
    status: 'SCHEDULED',
    delayMinutes: 0,
    delayCause: null,
    position: null,
    ...overrides,
  };
}

export function makeAircraft(overrides: Partial<Aircraft> = {}): Aircraft {
  return {
    registration: 'SX-SKA',
    type: 'Airbus A350-900',
    status: 'ACTIVE',
    groundedReason: null,
    location: 'LHR',
    currentFlight: null,
    totalHours: 12000,
    cycles: 3000,
    nextCheckDue: '2027-01-10',
    ...overrides,
  };
}

/** Minimal fetch Response stand-in for stubbing the network in tests. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
