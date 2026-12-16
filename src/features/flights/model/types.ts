export type FlightStatus = 'SCHEDULED' | 'BOARDING' | 'DELAYED' | 'EN_ROUTE' | 'LANDED' | 'CANCELLED';
export type DelayCause = 'WEATHER' | 'TECHNICAL' | 'CREW' | 'ATC' | 'MAINTENANCE';

export interface Airport {
  code: string; // IATA, e.g. LHR
  icao: string; // ICAO, e.g. EGLL
  city: string;
  lat: number;
  lon: number;
}

export interface FlightPosition {
  lat: number;
  lon: number;
  altitudeFt: number;
  groundSpeedKt: number;
  heading: number;
  /** 0..1 share of the route flown */
  progress: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  origin: Airport;
  destination: Airport;
  aircraftReg: string;
  aircraftType: string;
  captain: string;
  scheduledDeparture: string;
  scheduledArrival: string;
  estimatedDeparture: string;
  estimatedArrival: string;
  status: FlightStatus;
  delayMinutes: number;
  delayCause: DelayCause | null;
  position: FlightPosition | null;
}

export interface FlightsResponse {
  /** Operations clock of the server (the mock runs an accelerated clock). */
  asOf: string;
  flights: Flight[];
}

export type FlightChange =
  | { action: 'DELAY'; minutes: number; cause: DelayCause }
  | { action: 'CANCEL' }
  | { action: 'RESTORE' };

export interface FlightFilter {
  status: FlightStatus | 'ALL';
  airport: string | 'ALL';
  query: string;
}

export const FLIGHT_STATUS_LABEL: Record<FlightStatus, string> = {
  SCHEDULED: 'Scheduled',
  BOARDING: 'Boarding',
  DELAYED: 'Delayed',
  EN_ROUTE: 'En route',
  LANDED: 'Landed',
  CANCELLED: 'Cancelled',
};

export const DELAY_CAUSE_LABEL: Record<DelayCause, string> = {
  WEATHER: 'Weather',
  TECHNICAL: 'Technical',
  CREW: 'Crew',
  ATC: 'Air traffic control',
  MAINTENANCE: 'Maintenance',
};
