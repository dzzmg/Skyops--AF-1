import type { Airport } from '@/features/flights';
import type { User } from '@/features/auth';

export const AIRPORTS: Record<string, Airport> = {
  LHR: { code: 'LHR', icao: 'EGLL', city: 'London', lat: 51.47, lon: -0.4543 },
  JFK: { code: 'JFK', icao: 'KJFK', city: 'New York', lat: 40.6413, lon: -73.7781 },
  YYZ: { code: 'YYZ', icao: 'CYYZ', city: 'Toronto', lat: 43.6777, lon: -79.6248 },
  CDG: { code: 'CDG', icao: 'LFPG', city: 'Paris', lat: 49.0097, lon: 2.5479 },
  FRA: { code: 'FRA', icao: 'EDDF', city: 'Frankfurt', lat: 50.0379, lon: 8.5622 },
  MAD: { code: 'MAD', icao: 'LEMD', city: 'Madrid', lat: 40.4983, lon: -3.5676 },
  ATH: { code: 'ATH', icao: 'LGAV', city: 'Athens', lat: 37.9364, lon: 23.9445 },
  IST: { code: 'IST', icao: 'LTFM', city: 'Istanbul', lat: 41.2753, lon: 28.7519 },
  DXB: { code: 'DXB', icao: 'OMDB', city: 'Dubai', lat: 25.2532, lon: 55.3657 },
  SIN: { code: 'SIN', icao: 'WSSS', city: 'Singapore', lat: 1.3644, lon: 103.9915 },
  HND: { code: 'HND', icao: 'RJTT', city: 'Tokyo', lat: 35.5494, lon: 139.7798 },
};

/** Each aircraft flies back and forth on one city pair (a simple "rotation"). */
export const FLEET_PLAN = [
  { registration: 'SX-SKA', type: 'Airbus A350-900', route: ['LHR', 'JFK'], captain: 'Capt. A. Novak' },
  { registration: 'SX-SKB', type: 'Boeing 787-9', route: ['DXB', 'SIN'], captain: 'Capt. R. Haddad' },
  { registration: 'SX-SKC', type: 'Airbus A350-900', route: ['FRA', 'HND'], captain: 'Capt. M. Weber' },
  { registration: 'SX-SKD', type: 'Airbus A321neo', route: ['LHR', 'ATH'], captain: 'Capt. D. Reyes' },
  { registration: 'SX-SKE', type: 'Airbus A320neo', route: ['CDG', 'IST'], captain: 'Capt. L. Moreau' },
  { registration: 'SX-SKF', type: 'Boeing 737-8', route: ['FRA', 'MAD'], captain: 'Capt. J. Ortega' },
  { registration: 'SX-SKG', type: 'Airbus A321neo', route: ['ATH', 'DXB'], captain: 'Capt. K. Pappas' },
  { registration: 'SX-SKH', type: 'Boeing 787-9', route: ['CDG', 'YYZ'], captain: 'Capt. S. Tremblay' },
  { registration: 'SX-SKI', type: 'Boeing 737-8', route: ['IST', 'LHR'], captain: 'Capt. E. Yilmaz' },
  { registration: 'SX-SKJ', type: 'Airbus A320neo', route: ['MAD', 'ATH'], captain: 'Capt. P. Santos' },
] as const;

/** Demo accounts. Test-only credentials for this mock backend. */
export const USERS: (User & { password: string })[] = [
  {
    id: 'u-1',
    name: 'Elena Marsh',
    email: 'dispatcher@skyops.test',
    password: 'skyops123',
    role: 'DISPATCHER',
    base: 'LHR',
    licence: 'EASA Flight Dispatcher Licence',
    ratings: [],
    flightHours: 0,
    phone: '+44 20 7946 0101',
  },
  {
    id: 'u-2',
    name: 'Daniel Reyes',
    email: 'pilot@skyops.test',
    password: 'skyops123',
    role: 'PILOT',
    base: 'LHR',
    licence: 'ATPL(A)',
    ratings: ['A320', 'A321'],
    flightHours: 11840,
    phone: '+44 20 7946 0202',
  },
];
