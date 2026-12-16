import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { fetchAircraft, fetchWorkOrders } from '../model/fleetSlice';
import type { FleetState } from '../model/fleetSlice';
import {
  selectAircraftError,
  selectAircraftStatus,
  selectAllAircraft,
  selectWorkOrdersError,
  selectWorkOrdersStatus,
} from '../model/selectors';

export type FleetDispatch = ThunkDispatch<{ fleet: FleetState }, unknown, UnknownAction>;

/** Loads aircraft and work orders on first use and exposes their async status. */
export function useFleet() {
  const dispatch = useDispatch<FleetDispatch>();
  const aircraft = useSelector(selectAllAircraft);
  const status = useSelector(selectAircraftStatus);
  const error = useSelector(selectAircraftError);
  const workOrdersStatus = useSelector(selectWorkOrdersStatus);
  const workOrdersError = useSelector(selectWorkOrdersError);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchAircraft());
  }, [status, dispatch]);
  useEffect(() => {
    if (workOrdersStatus === 'idle') dispatch(fetchWorkOrders());
  }, [workOrdersStatus, dispatch]);

  const retry = useCallback(() => {
    dispatch(fetchAircraft());
    dispatch(fetchWorkOrders());
  }, [dispatch]);

  return { aircraft, status, error, workOrdersStatus, workOrdersError, retry };
}
