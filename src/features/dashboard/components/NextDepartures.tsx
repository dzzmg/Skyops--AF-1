import { Card, EmptyState } from '@/shared/components';
import { formatTime } from '@/shared/utils';
import type { TimeMode } from '@/shared/utils';
import { FlightStatusBadge } from '@/features/flights';
import type { Flight } from '@/features/flights';

export function NextDepartures({ flights, timeMode }: { flights: Flight[]; timeMode: TimeMode }) {
  return (
    <Card title="Next departures">
      {flights.length === 0 ? (
        <EmptyState title="No departures pending" />
      ) : (
        <ul className="dep-list">
          {flights.map((f) => (
            <li key={f.id} className="dep">
              <span className="mono strong">{f.flightNumber}</span>
              <span className="mono">
                {f.origin.code} → {f.destination.code}
              </span>
              <span className="mono dep__time">{formatTime(f.estimatedDeparture, timeMode)}</span>
              <FlightStatusBadge status={f.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
