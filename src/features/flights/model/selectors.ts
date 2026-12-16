import { createSelector } from '@reduxjs/toolkit';
import { flightsAdapter } from './flightsSlice';
import type { FlightsState } from './flightsSlice';
import type { Flight, FlightFilter } from './types';

type State = { flights: FlightsState };

const adapterSelectors = flightsAdapter.getSelectors((state: State) => state.flights);

export const selectAllFlights = adapterSelectors.selectAll;
export const selectFlightById = adapterSelectors.selectById;
export const selectFlightsStatus = (state: State) => state.flights.status;
export const selectFlightsError = (state: State) => state.flights.error;
export const selectFlightsRefreshError = (state: State) => state.flights.refreshError;
export const selectFlightsAsOf = (state: State) => state.flights.asOf;
export const selectFlightActionError = (state: State) => state.flights.actionError;
export const selectPendingFlightIds = (state: State) => state.flights.pendingIds;

/** Memoised: recomputed only when the flight list or the filter changes. */
export const selectFilteredFlights = createSelector(
  [selectAllFlights, (_: State, filter: FlightFilter) => filter],
  (flights, { status, airport, query }) => {
    const q = query.trim().toUpperCase();
    return flights.filter(
      (f) =>
        (status === 'ALL' || f.status === status) &&
        (airport === 'ALL' || f.origin.code === airport || f.destination.code === airport) &&
        (!q ||
          f.flightNumber.includes(q) ||
          f.aircraftReg.includes(q) ||
          f.origin.city.toUpperCase().includes(q) ||
          f.destination.city.toUpperCase().includes(q)),
    );
  },
);

export const selectAirborneFlights = createSelector([selectAllFlights], (flights) =>
  flights.filter((f): f is Flight & { position: NonNullable<Flight['position']> } => f.status === 'EN_ROUTE' && f.position !== null),
);

export const selectAirportCodes = createSelector([selectAllFlights], (flights) =>
  [...new Set(flights.flatMap((f) => [f.origin.code, f.destination.code]))].sort(),
);
