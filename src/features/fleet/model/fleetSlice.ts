import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { EntityState } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types';
import { toErrorMessage } from '@/shared/utils';
import { fleetApi } from '../api/fleetApi';
import type { Aircraft, NewWorkOrder, WorkOrder, WorkOrderStatus } from './types';

export const aircraftAdapter = createEntityAdapter<Aircraft, string>({
  selectId: (a) => a.registration,
  sortComparer: (a, b) => a.registration.localeCompare(b.registration),
});

export const workOrdersAdapter = createEntityAdapter<WorkOrder>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

export interface FleetState {
  aircraft: EntityState<Aircraft, string> & { status: AsyncStatus; error: string | null; isFetching: boolean };
  workOrders: EntityState<WorkOrder, string> & { status: AsyncStatus; error: string | null };
  /** Registrations / work-order ids with a mutation in flight. */
  pending: Record<string, true>;
  actionError: string | null;
}

export const initialFleetState: FleetState = {
  aircraft: aircraftAdapter.getInitialState({ status: 'idle', error: null, isFetching: false }),
  workOrders: workOrdersAdapter.getInitialState({ status: 'idle', error: null }),
  pending: {},
  actionError: null,
};

type Config = { rejectValue: string; state: { fleet: FleetState } };

export const fetchAircraft = createAsyncThunk<Aircraft[], void, Config>(
  'fleet/fetchAircraft',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await fleetApi.getAircraft(signal);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not load fleet'));
    }
  },
  { condition: (_, { getState }) => !getState().fleet.aircraft.isFetching },
);

export const fetchWorkOrders = createAsyncThunk<WorkOrder[], void, Config>('fleet/fetchWorkOrders', async (_, { rejectWithValue, signal }) => {
  try {
    return await fleetApi.getWorkOrders(signal);
  } catch (err) {
    return rejectWithValue(toErrorMessage(err, 'Could not load work orders'));
  }
});

export const groundAircraft = createAsyncThunk<Aircraft, { registration: string; reason: string }, Config>(
  'fleet/groundAircraft',
  async ({ registration, reason }, { rejectWithValue }) => {
    try {
      return await fleetApi.ground(registration, reason);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not ground aircraft'));
    }
  },
);

export const releaseAircraft = createAsyncThunk<Aircraft, { registration: string }, Config>(
  'fleet/releaseAircraft',
  async ({ registration }, { rejectWithValue }) => {
    try {
      return await fleetApi.release(registration);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not return aircraft to service'));
    }
  },
);

export const createWorkOrder = createAsyncThunk<WorkOrder, NewWorkOrder, Config>('fleet/createWorkOrder', async (order, { rejectWithValue }) => {
  try {
    return await fleetApi.createWorkOrder(order);
  } catch (err) {
    return rejectWithValue(toErrorMessage(err, 'Could not create work order'));
  }
});

export const setWorkOrderStatus = createAsyncThunk<WorkOrder, { id: string; status: WorkOrderStatus }, Config>(
  'fleet/setWorkOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      return await fleetApi.setWorkOrderStatus(id, status);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not update work order'));
    }
  },
);

const fleetSlice = createSlice({
  name: 'fleet',
  initialState: initialFleetState,
  reducers: {
    fleetActionErrorDismissed(state) {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- aircraft list -------------------------------------------------
      .addCase(fetchAircraft.pending, (state) => {
        state.aircraft.isFetching = true;
        if (state.aircraft.status !== 'succeeded') state.aircraft.status = 'loading';
      })
      .addCase(fetchAircraft.fulfilled, (state, action) => {
        state.aircraft.isFetching = false;
        state.aircraft.status = 'succeeded';
        state.aircraft.error = null;
        aircraftAdapter.setAll(state.aircraft, action.payload);
      })
      .addCase(fetchAircraft.rejected, (state, action) => {
        state.aircraft.isFetching = false;
        // A failed background refresh keeps the old list on screen.
        if (state.aircraft.ids.length === 0) {
          state.aircraft.status = 'failed';
          state.aircraft.error = action.payload ?? 'Could not load fleet';
        }
      })
      // ---- work orders ---------------------------------------------------
      .addCase(fetchWorkOrders.pending, (state) => {
        if (state.workOrders.status !== 'succeeded') state.workOrders.status = 'loading';
      })
      .addCase(fetchWorkOrders.fulfilled, (state, action) => {
        state.workOrders.status = 'succeeded';
        state.workOrders.error = null;
        workOrdersAdapter.setAll(state.workOrders, action.payload);
      })
      .addCase(fetchWorkOrders.rejected, (state, action) => {
        if (state.workOrders.ids.length === 0) {
          state.workOrders.status = 'failed';
          state.workOrders.error = action.payload ?? 'Could not load work orders';
        }
      })
      // ---- mutations -----------------------------------------------------
      .addCase(groundAircraft.pending, (state, a) => {
        state.pending[a.meta.arg.registration] = true;
        state.actionError = null;
      })
      .addCase(releaseAircraft.pending, (state, a) => {
        state.pending[a.meta.arg.registration] = true;
        state.actionError = null;
      })
      .addCase(createWorkOrder.pending, (state) => {
        state.pending['new-work-order'] = true;
        state.actionError = null;
      })
      .addCase(setWorkOrderStatus.pending, (state, a) => {
        state.pending[a.meta.arg.id] = true;
        state.actionError = null;
      })
      .addCase(groundAircraft.fulfilled, (state, a) => {
        delete state.pending[a.meta.arg.registration];
        aircraftAdapter.upsertOne(state.aircraft, a.payload);
      })
      .addCase(releaseAircraft.fulfilled, (state, a) => {
        delete state.pending[a.meta.arg.registration];
        aircraftAdapter.upsertOne(state.aircraft, a.payload);
      })
      .addCase(createWorkOrder.fulfilled, (state, a) => {
        delete state.pending['new-work-order'];
        workOrdersAdapter.addOne(state.workOrders, a.payload);
      })
      .addCase(setWorkOrderStatus.fulfilled, (state, a) => {
        delete state.pending[a.meta.arg.id];
        workOrdersAdapter.upsertOne(state.workOrders, a.payload);
      })
      .addCase(groundAircraft.rejected, (state, a) => {
        delete state.pending[a.meta.arg.registration];
        state.actionError = a.payload ?? 'Action failed';
      })
      .addCase(releaseAircraft.rejected, (state, a) => {
        delete state.pending[a.meta.arg.registration];
        state.actionError = a.payload ?? 'Action failed';
      })
      .addCase(createWorkOrder.rejected, (state, a) => {
        delete state.pending['new-work-order'];
        state.actionError = a.payload ?? 'Action failed';
      })
      .addCase(setWorkOrderStatus.rejected, (state, a) => {
        delete state.pending[a.meta.arg.id];
        state.actionError = a.payload ?? 'Action failed';
      });
  },
});

export const { fleetActionErrorDismissed } = fleetSlice.actions;
export const fleetReducer = fleetSlice.reducer;
