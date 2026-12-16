import type { DelayCause, Flight, FlightStatus } from '@/features/flights';
import type { Aircraft } from '@/features/fleet';
import { bearing, distanceKm, interpolateGreatCircle } from '@/shared/utils';
import { AIRPORTS } from './data';
import { aircraft, legs } from './db';
import type { Leg } from './db';

/**
 * Turns the stored schedule into live flight data for a given ops time:
 * computes knock-on delays, maintenance holds, statuses and aircraft positions.
 * This is "backend" logic; the frontend only receives the resulting JSON.
 */

const MIN = 60_000;
const MIN_TURNAROUND = 35 * MIN;
/** Estimated time to return a grounded aircraft to service. */
const MAINTENANCE_HOLD = 180 * MIN;
const BOARDING_WINDOW = 40 * MIN;

interface ComputedLeg {
  leg: Leg;
  dep: number;
  arr: number;
  cause: DelayCause | null;
}

export function computeLegs(now: number): ComputedLeg[] {
  const result: ComputedLeg[] = [];
  for (const ac of aircraft) {
    const own = legs.filter((l) => l.aircraftReg === ac.registration).sort((a, b) => a.scheduledDeparture - b.scheduledDeparture);
    let prevArr = -Infinity;
    let prevCause: DelayCause | null = null;
    for (const leg of own) {
      let dep = leg.scheduledDeparture + leg.manualDelay * MIN;
      let cause = leg.manualDelay > 0 ? leg.cause : null;
      if (leg.cancelled) {
        result.push({ leg, dep, arr: dep + leg.blockMinutes * MIN, cause });
        continue;
      }
      // Knock-on (reactionary) delay: the aircraft is not back from its previous leg yet.
      if (prevArr + MIN_TURNAROUND > dep) {
        dep = prevArr + MIN_TURNAROUND;
        cause = cause ?? prevCause ?? 'TECHNICAL';
      }
      // Maintenance hold: legs not started when the aircraft was grounded wait for release.
      if (ac.groundedAt !== null && dep > ac.groundedAt) {
        dep = Math.max(dep, now + MAINTENANCE_HOLD);
        cause = 'MAINTENANCE';
      }
      const arr = dep + leg.blockMinutes * MIN;
      result.push({ leg, dep, arr, cause });
      prevArr = arr;
      prevCause = cause;
    }
  }
  return result;
}

function statusOf(c: ComputedLeg, now: number, delayMinutes: number): FlightStatus {
  if (c.leg.cancelled) return 'CANCELLED';
  if (now >= c.arr) return 'LANDED';
  if (now >= c.dep) return 'EN_ROUTE';
  if (now >= c.dep - BOARDING_WINDOW && delayMinutes < 60) return 'BOARDING';
  if (delayMinutes >= 5) return 'DELAYED';
  return 'SCHEDULED';
}

function positionOf(c: ComputedLeg, now: number): Flight['position'] {
  const origin = AIRPORTS[c.leg.originCode];
  const dest = AIRPORTS[c.leg.destCode];
  const total = c.arr - c.dep;
  const elapsed = now - c.dep;
  const progress = Math.min(1, Math.max(0, elapsed / total));
  const point = interpolateGreatCircle(origin, dest, progress);
  const longHaul = c.leg.blockMinutes > 300;
  const cruiseFt = longHaul ? 39000 : 36000;
  const climbMs = 22 * MIN;
  const descentMs = 28 * MIN;
  const remaining = total - elapsed;
  const altitudeFt =
    elapsed < climbMs ? (elapsed / climbMs) * cruiseFt : remaining < descentMs ? Math.max(0, (remaining / descentMs) * cruiseFt) : cruiseFt;
  const cruiseKt = distanceKm(origin, dest) / 1.852 / ((c.leg.blockMinutes - 30) / 60);
  const speedFactor = 0.55 + 0.45 * (altitudeFt / cruiseFt);
  return {
    lat: point.lat,
    lon: point.lon,
    altitudeFt: Math.round(altitudeFt / 100) * 100,
    groundSpeedKt: Math.round(cruiseKt * speedFactor),
    heading: progress >= 1 ? bearing(origin, dest) : bearing(point, dest),
    progress,
  };
}

export function computeFlights(now: number): Flight[] {
  const regType = new Map(aircraft.map((a) => [a.registration, a.type]));
  return computeLegs(now).map((c) => {
    const delayMinutes = c.leg.cancelled ? 0 : Math.max(0, Math.round((c.dep - c.leg.scheduledDeparture) / MIN));
    const status = statusOf(c, now, delayMinutes);
    return {
      id: c.leg.id,
      flightNumber: c.leg.flightNumber,
      origin: AIRPORTS[c.leg.originCode],
      destination: AIRPORTS[c.leg.destCode],
      aircraftReg: c.leg.aircraftReg,
      aircraftType: regType.get(c.leg.aircraftReg) ?? '',
      captain: c.leg.captain,
      scheduledDeparture: new Date(c.leg.scheduledDeparture).toISOString(),
      scheduledArrival: new Date(c.leg.scheduledDeparture + c.leg.blockMinutes * MIN).toISOString(),
      estimatedDeparture: new Date(c.dep).toISOString(),
      estimatedArrival: new Date(c.arr).toISOString(),
      status,
      delayMinutes,
      delayCause: delayMinutes > 0 ? c.cause : null,
      position: status === 'EN_ROUTE' ? positionOf(c, now) : null,
    };
  });
}

export function computeAircraft(now: number): Aircraft[] {
  const flights = computeFlights(now);
  return aircraft.map((ac) => {
    const own = flights.filter((f) => f.aircraftReg === ac.registration && f.status !== 'CANCELLED');
    const airborne = own.find((f) => f.status === 'EN_ROUTE');
    const landed = own.filter((f) => f.status === 'LANDED').at(-1);
    const next = own.find((f) => f.status !== 'LANDED');
    return {
      registration: ac.registration,
      type: ac.type,
      status: ac.groundedAt !== null ? 'GROUNDED' : 'ACTIVE',
      groundedReason: ac.groundedReason,
      location: airborne ? null : (landed?.destination.code ?? next?.origin.code ?? null),
      currentFlight: airborne?.flightNumber ?? null,
      totalHours: ac.totalHours,
      cycles: ac.cycles,
      nextCheckDue: ac.nextCheckDue,
    };
  });
}

/** Current total delay of a leg, used when dispatch adds more delay on top. */
export function currentDelayOf(legId: string, now: number): number {
  const c = computeLegs(now).find((x) => x.leg.id === legId);
  return c ? Math.max(0, Math.round((c.dep - c.leg.scheduledDeparture) / MIN)) : 0;
}

/** On release from maintenance, freeze the delay already incurred on the next leg. */
export function freezeHoldDelay(registration: string, now: number): void {
  const nextLeg = computeLegs(now)
    .filter((c) => c.leg.aircraftReg === registration && !c.leg.cancelled && c.dep > now)
    .sort((a, b) => a.dep - b.dep)[0];
  if (!nextLeg) return;
  nextLeg.leg.manualDelay = Math.max(nextLeg.leg.manualDelay, Math.round((nextLeg.dep - nextLeg.leg.scheduledDeparture) / MIN));
  nextLeg.leg.cause = 'MAINTENANCE';
}
