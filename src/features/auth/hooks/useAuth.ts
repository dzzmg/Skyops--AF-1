import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { login, loggedOut } from '../model/authSlice';
import type { AuthState } from '../model/authSlice';
import { selectCanOperate, selectCurrentUser } from '../model/selectors';
import type { LoginCredentials } from '../model/types';

type AuthDispatch = ThunkDispatch<{ auth: AuthState }, unknown, UnknownAction>;

/**
 * Facade hook: components get the user and auth actions without knowing
 * that Redux is used underneath.
 */
export function useAuth() {
  const dispatch = useDispatch<AuthDispatch>();
  const user = useSelector(selectCurrentUser);
  const canOperate = useSelector(selectCanOperate);
  const loginStatus = useSelector((s: { auth: AuthState }) => s.auth.loginStatus);
  const loginError = useSelector((s: { auth: AuthState }) => s.auth.loginError);

  const signIn = useCallback((c: LoginCredentials) => dispatch(login(c)), [dispatch]);
  const signOut = useCallback(() => dispatch(loggedOut()), [dispatch]);

  return { user, canOperate, loginStatus, loginError, signIn, signOut };
}
