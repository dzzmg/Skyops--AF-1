import { createSelector } from '@reduxjs/toolkit';
import { DELAY_CAUSE_LABEL, FLIGHT_STATUS_LABEL, selectAllFlights } from '@/features/flights';
import type { DelayCause, FlightStatus } from '@/features/flights';
import { selectAllAircraft } from '@/features/fleet';

/**
 * The dashboard owns no data. It derives analytics from the public selectors of
 * the flights and fleet modules, so it always reflects their current state.
 * All selectors are memoised: charts re-render only when their input changes.
 */

const ON_TIME_THRESHOLD_MIN = 15; // industry convention: "on time" = within 15 minutes

export interface OpsKpis {
  totalFlights: number;
  airborne: number;
  delayed: number;
  cancelled: number;
  onTimeRate: number; // 0..1 across operated flights
  averageDelay: number; // minutes, delayed flights only
  fleetTotal: number;
  fleetGrounded: number;
}

export const selectOpsKpis = createSelector([selectAllFlights, selectAllAircraft], (flights, aircraft): OpsKpis => {
  const operated = flights.filter((f) => f.status !== 'CANCELLED');
  const onTime = operated.filter((f) => f.delayMinutes <= ON_TIME_THRESHOLD_MIN).length;
  const delayedFlights = operated.filter((f) => f.delayMinutes > 0);
  return {
    totalFlights: flights.length,
    airborne: flights.filter((f) => f.status === 'EN_ROUTE').length,
    delayed: flights.filter((f) => f.status === 'DELAYED').length,
    cancelled: flights.length - operated.length,
    onTimeRate: operated.length ? onTime / operated.length : 1,
    averageDelay: delayedFlights.length ? delayedFlights.reduce((s, f) => s + f.delayMinutes, 0) / delayedFlights.length : 0,
    fleetTotal: aircraft.length,
    fleetGrounded: aircraft.filter((a) => a.status === 'GROUNDED').length,
  };
});

export interface ChartDatum {
  key: string;
  label: string;
  value: number;
}

/** Total delay minutes per cause, largest first. */
export const selectDelayMinutesByCause = createSelector([selectAllFlights], (flights): ChartDatum[] => {
  const totals = new Map<DelayCause, number>();
  for (const f of flights) {
    if (f.status === 'CANCELLED' || !f.delayCause || f.delayMinutes <= 0) continue;
    totals.set(f.delayCause, (totals.get(f.delayCause) ?? 0) + f.delayMinutes);
  }
  return [...totals.entries()]
    .map(([key, value]) => ({ key, label: DELAY_CAUSE_LABEL[key], value }))
    .sort((a, b) => b.value - a.value);
});

const STATUS_ORDER: FlightStatus[] = ['SCHEDULED', 'BOARDING', 'DELAYED', 'EN_ROUTE', 'LANDED', 'CANCELLED'];

export const selectFlightsByStatus = createSelector([selectAllFlights], (flights): ChartDatum[] =>
  STATUS_ORDER.map((s) => ({ key: s, label: FLIGHT_STATUS_LABEL[s], value: flights.filter((f) => f.status === s).length })),
);

/** Scheduled block hours per aircraft across the day: how hard each tail is worked. */
export const selectBlockHoursByAircraft = createSelector([selectAllFlights], (flights): ChartDatum[] => {
  const hours = new Map<string, number>();
  for (const f of flights) {
    if (f.status === 'CANCELLED') continue;
    const h = (Date.parse(f.estimatedArrival) - Date.parse(f.estimatedDeparture)) / 3_600_000;
    hours.set(f.aircraftReg, (hours.get(f.aircraftReg) ?? 0) + h);
  }
  return [...hours.entries()]
    .map(([reg, value]) => ({ key: reg, label: reg, value: Math.round(value * 10) / 10 }))
    .sort((a, b) => b.value - a.value);
});

export const selectNextDepartures = createSelector([selectAllFlights], (flights) =>
  flights
    .filter((f) => f.status === 'SCHEDULED' || f.status === 'BOARDING' || f.status === 'DELAYED')
    .sort((a, b) => a.estimatedDeparture.localeCompare(b.estimatedDeparture))
    .slice(0, 6),
);
