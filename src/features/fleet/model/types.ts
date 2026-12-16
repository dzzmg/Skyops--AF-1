export type AircraftStatus = 'ACTIVE' | 'GROUNDED';

export interface Aircraft {
  registration: string;
  type: string;
  status: AircraftStatus;
  groundedReason: string | null;
  /** Airport where the aircraft is parked, or null while airborne. */
  location: string | null;
  /** Flight number currently being flown, if any. */
  currentFlight: string | null;
  totalHours: number;
  cycles: number;
  nextCheckDue: string;
}

export type WorkOrderPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'AOG';
export type WorkOrderStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE';

export interface WorkOrder {
  id: string;
  aircraftReg: string;
  title: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  createdAt: string;
}

export interface NewWorkOrder {
  aircraftReg: string;
  title: string;
  priority: WorkOrderPriority;
}

export const PRIORITY_LABEL: Record<WorkOrderPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  AOG: 'AOG – aircraft on ground',
};

export const WORK_ORDER_STATUS_LABEL: Record<WorkOrderStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};
