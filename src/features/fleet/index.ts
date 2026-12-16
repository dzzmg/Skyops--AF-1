/** Public API of the fleet & maintenance feature. */
export {
  fleetReducer,
  fetchAircraft,
  fetchWorkOrders,
  groundAircraft,
  releaseAircraft,
  createWorkOrder,
  setWorkOrderStatus,
} from './model/fleetSlice';
export type { FleetState } from './model/fleetSlice';
export { selectAllAircraft, selectGroundedAircraft, selectAircraftStatus, selectAllWorkOrders } from './model/selectors';
export type { Aircraft, AircraftStatus, WorkOrder, WorkOrderPriority, WorkOrderStatus, NewWorkOrder } from './model/types';
export { useFleet } from './hooks/useFleet';
export { FleetPage } from './containers/FleetPage';
