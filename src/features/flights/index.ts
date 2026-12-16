/**
 * Public API of the flights feature.
 * Dashboard and tracking read flight data through these selectors only.
 */
export { flightsReducer, fetchFlights, updateFlight, flightsUpserted } from './model/flightsSlice';
export type { FlightsState } from './model/flightsSlice';
export {
  selectAllFlights,
  selectFlightById,
  selectAirborneFlights,
  selectFlightsStatus,
  selectFlightsAsOf,
} from './model/selectors';
export type { Flight, FlightStatus, DelayCause, Airport, FlightPosition, FlightsResponse, FlightChange } from './model/types';
export { FLIGHT_STATUS_LABEL, DELAY_CAUSE_LABEL } from './model/types';
export { useFlights } from './hooks/useFlights';
export { FlightStatusBadge } from './components/FlightStatusBadge';
export { FlightBoardPage } from './containers/FlightBoardPage';
