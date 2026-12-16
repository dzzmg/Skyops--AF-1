import { apiClient } from '@/core';
import type { Flight, FlightChange, FlightsResponse } from '../model/types';

export const flightsApi = {
  getAll: (signal?: AbortSignal) => apiClient.get<FlightsResponse>('/flights', signal),
  update: (id: string, change: FlightChange) => apiClient.patch<Flight>(`/flights/${id}`, change),
};
