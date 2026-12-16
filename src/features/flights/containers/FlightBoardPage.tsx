import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AsyncBoundary, Banner, Card, Dialog, PageHeader } from '@/shared/components';
import { useDebounce } from '@/shared/hooks';
import { formatTime } from '@/shared/utils';
import { useSettings } from '@/features/settings';
import { selectCanOperate } from '@/features/auth';
import { useFlights } from '../hooks/useFlights';
import type { FlightsDispatch } from '../hooks/useFlights';
import { actionErrorDismissed, updateFlight } from '../model/flightsSlice';
import type { FlightsState } from '../model/flightsSlice';
import { selectAirportCodes, selectFilteredFlights, selectFlightActionError, selectPendingFlightIds } from '../model/selectors';
import type { Flight, FlightFilter } from '../model/types';
import { FlightFilters } from '../components/FlightFilters';
import { FlightTable } from '../components/FlightTable';
import { DelayForm } from '../components/DelayForm';

type State = { flights: FlightsState };

/**
 * Container: wires state, settings and permissions to the presenters.
 * It holds no markup of its own beyond layout.
 */
export function FlightBoardPage() {
  const dispatch = useDispatch<FlightsDispatch>();
  const { status, error, refreshError, asOf, retry } = useFlights();
  const { settings } = useSettings();
  const canOperate = useSelector(selectCanOperate);

  const [filter, setFilter] = useState<FlightFilter>({ status: 'ALL', airport: 'ALL', query: '' });
  const debouncedQuery = useDebounce(filter.query, 250);
  const effectiveFilter = useMemo(() => ({ ...filter, query: debouncedQuery }), [filter, debouncedQuery]);

  const flights = useSelector((s: State) => selectFilteredFlights(s, effectiveFilter));
  const airports = useSelector(selectAirportCodes);
  const pendingIds = useSelector(selectPendingFlightIds);
  const actionError = useSelector(selectFlightActionError);
  const [delayTarget, setDelayTarget] = useState<Flight | null>(null);

  return (
    <>
      <PageHeader
        title="Flight operations"
        subtitle={asOf ? `Ops clock ${formatTime(asOf, settings.timeMode)} · live updates every 5 s` : 'Loading schedule…'}
      />
      {refreshError && <Banner>Live update failed ({refreshError}). Showing the last data received.</Banner>}
      {actionError && (
        <Banner tone="danger">
          {actionError}{' '}
          <button className="link" onClick={() => dispatch(actionErrorDismissed())}>
            Dismiss
          </button>
        </Banner>
      )}
      <Card>
        <FlightFilters filter={filter} airports={airports} onChange={setFilter} />
        <AsyncBoundary status={status} error={error} onRetry={retry} loadingLabel="Loading flight schedule…">
          <FlightTable
            flights={flights}
            timeMode={settings.timeMode}
            canOperate={canOperate}
            pendingIds={pendingIds}
            onDelay={setDelayTarget}
            onCancel={(f) => dispatch(updateFlight({ id: f.id, change: { action: 'CANCEL' } }))}
            onRestore={(f) => dispatch(updateFlight({ id: f.id, change: { action: 'RESTORE' } }))}
          />
        </AsyncBoundary>
      </Card>
      <Dialog open={delayTarget !== null} title={`Delay ${delayTarget?.flightNumber ?? ''}`} onClose={() => setDelayTarget(null)}>
        {delayTarget && (
          <DelayForm
            flight={delayTarget}
            onCancel={() => setDelayTarget(null)}
            onSubmit={(minutes, cause) => {
              dispatch(updateFlight({ id: delayTarget.id, change: { action: 'DELAY', minutes, cause } }));
              setDelayTarget(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
