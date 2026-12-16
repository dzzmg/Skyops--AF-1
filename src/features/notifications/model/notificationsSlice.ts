import { createAsyncThunk, createEntityAdapter, createSlice, nanoid } from '@reduxjs/toolkit';
import type { EntityState, PayloadAction } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types';
import { toErrorMessage } from '@/shared/utils';
import { notificationsApi } from '../api/notificationsApi';
import type { NewNotification, OpsNotification } from './types';

const MAX_ITEMS = 50;

export const notificationsAdapter = createEntityAdapter<OpsNotification>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

export interface NotificationsState extends EntityState<OpsNotification, string> {
  status: AsyncStatus;
  error: string | null;
}

export const initialNotificationsState: NotificationsState = notificationsAdapter.getInitialState({ status: 'idle', error: null });

export const fetchNotifications = createAsyncThunk<OpsNotification[], void, { rejectValue: string }>(
  'notifications/fetchAll',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await notificationsApi.getAll(signal);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not load alerts'));
    }
  },
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: initialNotificationsState,
  reducers: {
    /**
     * The notifications module does not know who raises alerts.
     * Any part of the app (through the app-level listeners) dispatches this action.
     */
    notificationAdded: {
      reducer(state, action: PayloadAction<OpsNotification>) {
        notificationsAdapter.addOne(state, action.payload);
        const overflow = state.ids.slice(MAX_ITEMS);
        if (overflow.length) notificationsAdapter.removeMany(state, overflow);
      },
      prepare(n: NewNotification) {
        return { payload: { ...n, id: nanoid(), createdAt: new Date().toISOString(), read: false } };
      },
    },
    notificationRead(state, action: PayloadAction<string>) {
      notificationsAdapter.updateOne(state, { id: action.payload, changes: { read: true } });
    },
    allNotificationsRead(state) {
      notificationsAdapter.updateMany(
        state,
        state.ids.map((id) => ({ id, changes: { read: true } })),
      );
    },
    notificationsCleared(state) {
      notificationsAdapter.removeAll(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Merge: keep alerts raised locally before the server answered.
        notificationsAdapter.upsertMany(state, action.payload);
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load alerts';
      });
  },
});

export const { notificationAdded, notificationRead, allNotificationsRead, notificationsCleared } = notificationsSlice.actions;
export const notificationsReducer = notificationsSlice.reducer;
