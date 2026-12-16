import type { DelayCause } from '@/features/flights';
import type { Aircraft, WorkOrder } from '@/features/fleet';
import type { OpsNotification } from '@/features/notifications';
import { distanceKm } from '@/shared/utils';
import { AIRPORTS, FLEET_PLAN, USERS } from './data';
import { TIME_SCALE } from './config';

/**
 * In-memory "database" of the mock backend. It is rebuilt on every page load,
 * so each demo starts from a clean, realistic schedule around the current time.
 */

const MIN = 60_000;
const HOUR = 60 * MIN;

// Deterministic pseudo-random generator: the same seed gives the same "day".
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- simulated operations clock ---------------------------------------------
const realStart = Date.now();
const simStart = Math.floor(realStart / MIN) * MIN;
export const simNow = () => simStart + (Date.now() - realStart) * TIME_SCALE;

export interface Leg {
  id: string;
  flightNumber: string;
  aircraftReg: string;
  originCode: string;
  destCode: string;
  captain: string;
  scheduledDeparture: number;
  blockMinutes: number;
  /** Delay entered by dispatch (minutes); knock-on delays are computed on top. */
  manualDelay: number;
  cause: DelayCause | null;
  cancelled: boolean;
}

export interface AircraftRecord {
  registration: string;
  type: string;
  groundedAt: number | null;
  groundedReason: string | null;
  totalHours: number;
  cycles: number;
  nextCheckDue: string;
}

const rand = mulberry32(20261212);
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const CAUSES: DelayCause[] = ['WEATHER', 'ATC', 'CREW', 'TECHNICAL', 'WEATHER', 'ATC'];

export const legs: Leg[] = [];
export const aircraft: AircraftRecord[] = [];

FLEET_PLAN.forEach((plan, i) => {
  const [a, b] = plan.route;
  const km = distanceKm(AIRPORTS[a], AIRPORTS[b]);
  const block = Math.round((km / 820) * 60 + 30); // cruise ~820 km/h + taxi/climb allowance
  const turnaround = block > 300 ? 120 : 60;
  // The ops day started ~10 h ago, so some flights have already landed; staggering the
  // first departure puts some aircraft in the air and others on the ground at start-up.
  let dep = simStart - 10 * HOUR + Math.round(rand() * (block + turnaround)) * MIN;
  dep = Math.round(dep / (5 * MIN)) * 5 * MIN;
  let legNo = 0;
  while (dep < simStart + 26 * HOUR) {
    const outbound = legNo % 2 === 0;
    legs.push({
      id: `${plan.registration}-${legNo}`,
      flightNumber: `SKX${100 + i * 20 + legNo}`,
      aircraftReg: plan.registration,
      originCode: outbound ? a : b,
      destCode: outbound ? b : a,
      captain: plan.captain,
      scheduledDeparture: dep,
      blockMinutes: block,
      manualDelay: 0,
      cause: null,
      cancelled: false,
    });
    dep += (block + turnaround) * MIN;
    legNo += 1;
  }
  aircraft.push({
    registration: plan.registration,
    type: plan.type,
    groundedAt: null,
    groundedReason: null,
    totalHours: Math.round(4000 + rand() * 36000),
    cycles: Math.round(1500 + rand() * 9000),
    nextCheckDue: new Date(simStart + Math.round(3 + rand() * 60) * 24 * HOUR).toISOString().slice(0, 10),
  });
});

// Sprinkle realistic disruption over the day.
for (const leg of legs) {
  if (rand() < 0.16) {
    leg.manualDelay = 10 + Math.round(rand() * 8) * 5;
    leg.cause = pick(CAUSES);
  }
}
const future = legs.filter((l) => l.scheduledDeparture > simStart + 4 * HOUR);
if (future.length) future[Math.floor(rand() * future.length)].cancelled = true;

let woSeq = 1;
const ago = (h: number) => new Date(Date.now() - h * HOUR).toISOString();
export const workOrders: WorkOrder[] = [
  { id: `wo-${woSeq++}`, aircraftReg: 'SX-SKD', title: 'Replace cabin PA handset, row 12', priority: 'LOW', status: 'OPEN', createdAt: ago(20) },
  { id: `wo-${woSeq++}`, aircraftReg: 'SX-SKA', title: 'Engine 2 borescope inspection', priority: 'HIGH', status: 'IN_PROGRESS', createdAt: ago(9) },
  { id: `wo-${woSeq++}`, aircraftReg: 'SX-SKF', title: 'A-check preparation', priority: 'MEDIUM', status: 'OPEN', createdAt: ago(5) },
  { id: `wo-${woSeq++}`, aircraftReg: 'SX-SKH', title: 'Galley oven 3 inoperative (MEL 25-31)', priority: 'MEDIUM', status: 'OPEN', createdAt: ago(3) },
  { id: `wo-${woSeq++}`, aircraftReg: 'SX-SKC', title: 'Update navigation database (AIRAC)', priority: 'LOW', status: 'DONE', createdAt: ago(30) },
];
export const nextWorkOrderId = () => `wo-${woSeq++}`;

export const notifications: OpsNotification[] = [
  {
    id: 'n-seed-1',
    severity: 'WARNING',
    title: 'Weather advisory · DXB',
    message: 'Sandstorm forecast this evening. Expect ATC flow restrictions.',
    createdAt: ago(0.4),
    read: false,
  },
  {
    id: 'n-seed-2',
    severity: 'INFO',
    title: 'Shift handover',
    message: 'Night-shift handover notes are published.',
    createdAt: ago(1.5),
    read: true,
  },
];

export const users = USERS;

export type AircraftView = Aircraft;
