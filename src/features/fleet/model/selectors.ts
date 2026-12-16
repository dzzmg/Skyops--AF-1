import { createSelector } from '@reduxjs/toolkit';
import { aircraftAdapter, workOrdersAdapter } from './fleetSlice';
import type { FleetState } from './fleetSlice';

type State = { fleet: FleetState };

const aircraftSelectors = aircraftAdapter.getSelectors((s: State) => s.fleet.aircraft);
const workOrderSelectors = workOrdersAdapter.getSelectors((s: State) => s.fleet.workOrders);

export const selectAllAircraft = aircraftSelectors.selectAll;
export const selectAircraftByReg = aircraftSelectors.selectById;
export const selectAllWorkOrders = workOrderSelectors.selectAll;
export const selectAircraftStatus = (s: State) => s.fleet.aircraft.status;
export const selectAircraftError = (s: State) => s.fleet.aircraft.error;
export const selectWorkOrdersStatus = (s: State) => s.fleet.workOrders.status;
export const selectWorkOrdersError = (s: State) => s.fleet.workOrders.error;
export const selectFleetPending = (s: State) => s.fleet.pending;
export const selectFleetActionError = (s: State) => s.fleet.actionError;

export const selectGroundedAircraft = createSelector([selectAllAircraft], (list) => list.filter((a) => a.status === 'GROUNDED'));

/** Open (not done) work orders counted per aircraft registration. */
export const selectOpenWorkOrderCounts = createSelector([selectAllWorkOrders], (orders) => {
  const counts: Record<string, number> = {};
  for (const o of orders) if (o.status !== 'DONE') counts[o.aircraftReg] = (counts[o.aircraftReg] ?? 0) + 1;
  return counts;
});

export const selectWorkOrdersForAircraft = createSelector(
  [selectAllWorkOrders, (_: State, reg: string | null) => reg],
  (orders, reg) => (reg ? orders.filter((o) => o.aircraftReg === reg) : orders),
);
