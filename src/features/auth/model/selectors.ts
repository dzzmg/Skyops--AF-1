import type { AuthState } from './authSlice';

type State = { auth: AuthState };

export const selectCurrentUser = (state: State) => state.auth.user;
export const selectIsAuthenticated = (state: State) => state.auth.user !== null;
export const selectSessionStatus = (state: State) => state.auth.sessionStatus;
export const selectCanOperate = (state: State) => state.auth.user?.role === 'DISPATCHER';
