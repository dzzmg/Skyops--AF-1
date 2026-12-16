import { useSelector } from 'react-redux';
import { AsyncBoundary, Banner, PageHeader } from '@/shared/components';
import { formatTime } from '@/shared/utils';
import { useFlights } from '@/features/flights';
import { useFleet } from '@/features/fleet';
import { useSettings } from '@/features/settings';
import { selectBlockHoursByAircraft, selectDelayMinutesByCause, selectFlightsByStatus, selectNextDepartures, selectOpsKpis } from '../model/selectors';
import { KpiGrid } from '../components/KpiGrid';
import { BarChartCard } from '../components/BarChartCard';
import { NextDepartures } from '../components/NextDepartures';

export function DashboardPage() {
  // Re-using the public hooks of other features: the dashboard composes them, it does not duplicate them.
  const flights = useFlights();
  const fleet = useFleet();
  const { settings } = useSettings();

  const kpis = useSelector(selectOpsKpis);
  const byCause = useSelector(selectDelayMinutesByCause);
  const byStatus = useSelector(selectFlightsByStatus);
  const blockHours = useSelector(selectBlockHoursByAircraft);
  const next = useSelector(selectNextDepartures);

  // The dashboard needs both sources; show the first failure, retry both.
  const status = flights.status === 'failed' || fleet.status === 'failed' ? 'failed' : flights.status === 'succeeded' && fleet.status === 'succeeded' ? 'succeeded' : 'loading';
  const retry = () => {
    flights.retry();
    fleet.retry();
  };

  return (
    <>
      <PageHeader title="Operations dashboard" subtitle={flights.asOf ? `Ops clock ${formatTime(flights.asOf, settings.timeMode)}` : 'Loading…'} />
      {flights.refreshError && <Banner>Live update failed. Figures may be out of date.</Banner>}
      <AsyncBoundary status={status} error={flights.error ?? fleet.error} onRetry={retry} loadingLabel="Loading operations data…">
        <KpiGrid kpis={kpis} />
        <div className="grid grid--2">
          <BarChartCard title="Delay minutes by cause" data={byCause} unit="min" emptyText="No delays recorded" />
          <BarChartCard title="Flights by status" data={byStatus} unit="flights" emptyText="No flights" layout="horizontal" />
          <BarChartCard title="Fleet utilisation · scheduled block hours" data={blockHours} unit="h" emptyText="No flights scheduled" />
          <NextDepartures flights={next} timeMode={settings.timeMode} />
        </div>
      </AsyncBoundary>
    </>
  );
}
