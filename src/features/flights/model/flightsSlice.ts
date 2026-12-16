import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { EntityState, PayloadAction } from '@reduxjs/toolkit';
import type { AsyncStatus } from '@/shared/types';
import { toErrorMessage } from '@/shared/utils';
import { flightsApi } from '../api/flightsApi';
import type { Flight, FlightChange, FlightsResponse } from './types';

/** Normalised storage: flights are kept by id, sorted by scheduled departure. */
export const flightsAdapter = createEntityAdapter<Flight>({
  sortComparer: (a, b) => a.scheduledDeparture.localeCompare(b.scheduledDeparture),
});

export interface FlightsState extends EntityState<Flight, string> {
  /** First-load status: drives the spinner / error screen. */
  status: AsyncStatus;
  error: string | null;
  /** A background refresh is running (no spinner, data stays on screen). */
  isFetching: boolean;
  /** Last background refresh failed while older data is still shown. */
  refreshError: string | null;
  asOf: string | null;
  /** Flights with a mutation in progress, to disable their buttons. */
  pendingIds: Record<string, true>;
  actionError: string | null;
}

export const initialFlightsState: FlightsState = flightsAdapter.getInitialState({
  status: 'idle',
  error: null,
  isFetching: false,
  refreshError: null,
  asOf: null,
  pendingIds: {},
  actionError: null,
});

type ThunkState = { flights: FlightsState };

export const fetchFlights = createAsyncThunk<FlightsResponse, void, { rejectValue: string; state: ThunkState }>(
  'flights/fetchAll',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await flightsApi.getAll(signal);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not load flights'));
    }
  },
  // Never run two fetches at once: polling + manual retry would otherwise race.
  { condition: (_, { getState }) => !getState().flights.isFetching },
);

export const updateFlight = createAsyncThunk<Flight, { id: string; change: FlightChange }, { rejectValue: string }>(
  'flights/update',
  async ({ id, change }, { rejectWithValue }) => {
    try {
      return await flightsApi.update(id, change);
    } catch (err) {
      return rejectWithValue(toErrorMessage(err, 'Could not update flight'));
    }
  },
);

const flightsSlice = createSlice({
  name: 'flights',
  initialState: initialFlightsState,
  reducers: {
    actionErrorDismissed(state) {
      state.actionError = null;
    },
    /** Allows other modules (via the app layer) to push fresh flight data. */
    flightsUpserted(state, action: PayloadAction<Flight[]>) {
      flightsAdapter.upsertMany(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFlights.pending, (state) => {
        state.isFetching = true;
        if (state.status === 'idle' || state.status === 'failed') {
          state.status = 'loading';
          state.error = null;
        }
      })
      .addCase(fetchFlights.fulfilled, (state, action) => {
        state.isFetching = false;
        state.status = 'succeeded';
        state.error = null;
        state.refreshError = null;
        state.asOf = action.payload.asOf;
        flightsAdapter.setAll(state, action.payload.flights);
      })
      .addCase(fetchFlights.rejected, (state, action) => {
        state.isFetching = false;
        const message = action.payload ?? 'Could not load flights';
        if (state.ids.length > 0) {
          // Keep showing the data we have; just warn that it may be stale.
          state.status = 'succeeded';
          state.refreshError = message;
        } else {
          state.status = 'failed';
          state.error = message;
        }
      })
      .addCase(updateFlight.pending, (state, action) => {
        state.pendingIds[action.meta.arg.id] = true;
        state.actionError = null;
      })
      .addCase(updateFlight.fulfilled, (state, action) => {
        delete state.pendingIds[action.meta.arg.id];
        flightsAdapter.upsertOne(state, action.payload);
      })
      .addCase(updateFlight.rejected, (state, action) => {
        delete state.pendingIds[action.meta.arg.id];
        state.actionError = action.payload ?? 'Could not update flight';
      });
  },
});

export const { actionErrorDismissed, flightsUpserted } = flightsSlice.actions;
export const flightsReducer = flightsSlice.reducer;
