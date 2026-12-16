import { apiClient } from '@/core';
import type { OpsNotification } from '../model/types';

export const notificationsApi = {
  getAll: (signal?: AbortSignal) => apiClient.get<OpsNotification[]>('/notifications', signal),
};
