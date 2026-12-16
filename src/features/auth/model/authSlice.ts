import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { tokenStorage } from '@/core';
import type { AsyncStatus } from '@/shared/types';
import { toErrorMessage } from '@/shared/utils';
import { authApi } from '../api/authApi';
import type { LoginCredentials, ProfileUpdate, User } from './types';

export interface AuthState {
  user: User | null;
  /** 'idle' until we know whether a stored session is valid. */
  sessionStatus: AsyncStatus;
  loginStatus: AsyncStatus;
  loginError: string | null;
  profileStatus: AsyncStatus;
  profileError: string | null;
}

const initialState: AuthState = {
  user: null,
  sessionStatus: 'idle',
  loginStatus: 'idle',
  loginError: null,
  profileStatus: 'idle',
  profileError: null,
};

export const login = createAsyncThunk<User, LoginCredentials, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { token, user } = await authApi.login(credentials);
      tokenStorage.set(token);
      return user;
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Sign-in failed'));
    }
  },
);

/** Restores the session on page load if a token is stored. */
export const restoreSession = createAsyncThunk<User | null, void, { rejectValue: string }>(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    if (!tokenStorage.get()) return null;
    try {
      return await authApi.me();
    } catch (err) {
      tokenStorage.clear();
      return rejectWithValue(toErrorMessage(err));
    }
  },
);

export const updateProfile = createAsyncThunk<User, ProfileUpdate, { rejectValue: string }>(
  'auth/updateProfile',
  async (update, { rejectWithValue }) => {
    try {
      return await authApi.updateProfile(update);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not save profile'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut(state) {
      tokenStorage.clear();
      state.user = null;
      state.loginStatus = 'idle';
      state.loginError = null;
      state.sessionStatus = 'succeeded';
    },
    profileErrorCleared(state) {
      state.profileError = null;
      state.profileStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading';
        state.loginError = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded';
        state.user = action.payload;
        state.sessionStatus = 'succeeded';
      })
      .addCase(login.rejected, (state, action) => {
        state.loginStatus = 'failed';
        state.loginError = action.payload ?? 'Sign-in failed';
      })
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.sessionStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.sessionStatus = 'succeeded';
        state.user = null;
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload ?? 'Could not save profile';
      });
  },
});

export const { loggedOut, profileErrorCleared } = authSlice.actions;
export const authReducer = authSlice.reducer;
