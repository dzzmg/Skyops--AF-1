import { StatCard } from '@/shared/components';
import { formatDuration, formatPercent } from '@/shared/utils';
import type { OpsKpis } from '../model/selectors';

export function KpiGrid({ kpis }: { kpis: OpsKpis }) {
  const otpTone = kpis.onTimeRate >= 0.8 ? 'good' : kpis.onTimeRate >= 0.65 ? 'warning' : 'danger';
  return (
    <div className="kpi-grid">
      <StatCard label="On-time performance" value={formatPercent(kpis.onTimeRate)} hint="Flights within 15 min of schedule" tone={otpTone} />
      <StatCard label="Airborne now" value={kpis.airborne} hint={`of ${kpis.totalFlights} flights in the schedule`} />
      <StatCard
        label="Delayed"
        value={kpis.delayed}
        hint={kpis.averageDelay > 0 ? `Average delay ${formatDuration(kpis.averageDelay)}` : 'No delays'}
        tone={kpis.delayed > 0 ? 'warning' : 'default'}
      />
      <StatCard label="Cancelled" value={kpis.cancelled} tone={kpis.cancelled > 0 ? 'danger' : 'default'} />
      <StatCard
        label="Fleet available"
        value={`${kpis.fleetTotal - kpis.fleetGrounded}/${kpis.fleetTotal}`}
        hint={kpis.fleetGrounded > 0 ? `${kpis.fleetGrounded} grounded` : 'All aircraft serviceable'}
        tone={kpis.fleetGrounded > 0 ? 'danger' : 'good'}
      />
    </div>
  );
}
