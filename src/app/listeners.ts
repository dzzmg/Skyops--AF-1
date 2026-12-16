import { isAnyOf } from '@reduxjs/toolkit';
import { fetchFlights, updateFlight, DELAY_CAUSE_LABEL } from '@/features/flights';
import { createWorkOrder, fetchAircraft, groundAircraft, releaseAircraft, setWorkOrderStatus } from '@/features/fleet';
import { notificationAdded } from '@/features/notifications';
import { startAppListening } from './listenerMiddleware';

/**
 * Cross-feature coordination lives HERE, in the composition root, and nowhere else.
 *
 * Features stay unaware of each other: fleet does not know that grounding an
 * aircraft delays flights, and neither of them knows that notifications exist.
 * These listeners translate events from one module into actions on another:
 *
 *   fleet/groundAircraft  ──▶ flights/fetchFlights   (show the held flights)
 *                         └─▶ notifications/added     (raise an alert)
 *   flights/updateFlight  ──▶ notifications/added
 *   flights/fetchFlights  ──▶ notifications/added     (landings detected by polling)
 */
let registered = false;

export function registerOpsListeners(): void {
  if (registered) return;
  registered = true;

  // Aircraft grounded / released → refresh flights + fleet, raise an alert.
  startAppListening({
    actionCreator: groundAircraft.fulfilled,
    effect: (action, api) => {
      const { registration, reason } = action.meta.arg;
      api.dispatch(
        notificationAdded({
          severity: 'CRITICAL',
          title: `${registration} grounded`,
          message: `${reason}. Its next departures are held for maintenance.`,
        }),
      );
      api.dispatch(fetchFlights());
    },
  });

  startAppListening({
    actionCreator: releaseAircraft.fulfilled,
    effect: (action, api) => {
      api.dispatch(
        notificationAdded({
          severity: 'INFO',
          title: `${action.meta.arg.registration} back in service`,
          message: 'Maintenance hold lifted. Next departure re-planned.',
        }),
      );
      api.dispatch(fetchFlights());
    },
  });

  // Dispatcher changed a flight → alert everyone watching the console.
  startAppListening({
    actionCreator: updateFlight.fulfilled,
    effect: (action, api) => {
      const flight = action.payload;
      const change = action.meta.arg.change;
      const label = `${flight.flightNumber} ${flight.origin.code}→${flight.destination.code}`;
      if (change.action === 'DELAY') {
        api.dispatch(
          notificationAdded({
            severity: 'WARNING',
            title: `${label} delayed`,
            message: `+${change.minutes} min (${DELAY_CAUSE_LABEL[change.cause]}). Total delay ${flight.delayMinutes} min.`,
          }),
        );
      } else if (change.action === 'CANCEL') {
        api.dispatch(notificationAdded({ severity: 'CRITICAL', title: `${label} cancelled`, message: 'Passengers to be re-accommodated.' }));
      } else {
        api.dispatch(notificationAdded({ severity: 'INFO', title: `${label} reinstated`, message: 'Flight is back on the schedule.' }));
      }
      // Knock-on delays may have moved later legs of the same aircraft.
      api.dispatch(fetchFlights());
      api.dispatch(fetchAircraft());
    },
  });

  // AOG / high-priority work orders deserve an alert.
  startAppListening({
    actionCreator: createWorkOrder.fulfilled,
    effect: (action, api) => {
      const wo = action.payload;
      if (wo.priority === 'AOG' || wo.priority === 'HIGH') {
        api.dispatch(
          notificationAdded({
            severity: wo.priority === 'AOG' ? 'CRITICAL' : 'WARNING',
            title: `${wo.priority} work order · ${wo.aircraftReg}`,
            message: wo.title,
          }),
        );
      }
    },
  });

  // Landings detected by comparing the previous and new poll results.
  startAppListening({
    actionCreator: fetchFlights.fulfilled,
    effect: (action, api) => {
      const previous = api.getOriginalState().flights.entities;
      for (const f of action.payload.flights) {
        const before = previous[f.id];
        if (before && before.status === 'EN_ROUTE' && f.status === 'LANDED') {
          api.dispatch(
            notificationAdded({
              severity: 'INFO',
              title: `${f.flightNumber} landed in ${f.destination.city}`,
              message: f.delayMinutes > 15 ? `Arrived ${f.delayMinutes} min late.` : 'Arrived on time.',
            }),
          );
        }
      }
    },
  });

  // Any failed operator action becomes a visible alert as well.
  startAppListening({
    matcher: isAnyOf(updateFlight.rejected, groundAircraft.rejected, releaseAircraft.rejected, createWorkOrder.rejected, setWorkOrderStatus.rejected),
    effect: (action, api) => {
      const reason = (action as { payload?: unknown }).payload;
      api.dispatch(
        notificationAdded({
          severity: 'WARNING',
          title: 'Action failed',
          message: typeof reason === 'string' ? reason : 'The server rejected the request.',
        }),
      );
    },
  });
}
