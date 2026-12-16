import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { fetchFlights } from '../model/flightsSlice';
import type { FlightsState } from '../model/flightsSlice';
import { selectAllFlights, selectFlightsAsOf, selectFlightsError, selectFlightsRefreshError, selectFlightsStatus } from '../model/selectors';

type State = { flights: FlightsState };
export type FlightsDispatch = ThunkDispatch<State, unknown, UnknownAction>;

/**
 * Reusable hook: gives any component the flight list with its async status,
 * and triggers the first load if nobody has loaded flights yet.
 * Live refresh (polling) is started once by the app layer, not here.
 */
export function useFlights() {
  const dispatch = useDispatch<FlightsDispatch>();
  const flights = useSelector(selectAllFlights);
  const status = useSelector(selectFlightsStatus);
  const error = useSelector(selectFlightsError);
  const refreshError = useSelector(selectFlightsRefreshError);
  const asOf = useSelector(selectFlightsAsOf);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchFlights());
  }, [status, dispatch]);

  const retry = useCallback(() => dispatch(fetchFlights()), [dispatch]);

  return { flights, status, error, refreshError, asOf, retry };
}
