import { apiClient } from '@/core';
import type { LoginCredentials, LoginResponse, ProfileUpdate, User } from '../model/types';

/** Data-access layer of the auth feature: the only place that knows its endpoints. */
export const authApi = {
  login: (credentials: LoginCredentials) => apiClient.post<LoginResponse>('/auth/login', credentials),
  me: (signal?: AbortSignal) => apiClient.get<User>('/me', signal),
  updateProfile: (update: ProfileUpdate) => apiClient.put<User>('/me', update),
};
