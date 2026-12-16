import { apiClient } from '@/core';
import type { Aircraft, NewWorkOrder, WorkOrder, WorkOrderStatus } from '../model/types';

export const fleetApi = {
  getAircraft: (signal?: AbortSignal) => apiClient.get<Aircraft[]>('/aircraft', signal),
  ground: (registration: string, reason: string) => apiClient.post<Aircraft>(`/aircraft/${registration}/ground`, { reason }),
  release: (registration: string) => apiClient.post<Aircraft>(`/aircraft/${registration}/release`),
  getWorkOrders: (signal?: AbortSignal) => apiClient.get<WorkOrder[]>('/work-orders', signal),
  createWorkOrder: (order: NewWorkOrder) => apiClient.post<WorkOrder>('/work-orders', order),
  setWorkOrderStatus: (id: string, status: WorkOrderStatus) => apiClient.patch<WorkOrder>(`/work-orders/${id}`, { status }),
};
