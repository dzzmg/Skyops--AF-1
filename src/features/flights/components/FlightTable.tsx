import { Button, EmptyState } from '@/shared/components';
import { formatDuration, formatTime } from '@/shared/utils';
import type { TimeMode } from '@/shared/utils';
import { DELAY_CAUSE_LABEL } from '../model/types';
import type { Flight } from '../model/types';
import { FlightStatusBadge } from './FlightStatusBadge';

interface FlightTableProps {
  flights: Flight[];
  timeMode: TimeMode;
  canOperate: boolean;
  pendingIds: Record<string, true>;
  onDelay: (flight: Flight) => void;
  onCancel: (flight: Flight) => void;
  onRestore: (flight: Flight) => void;
}

const isEditable = (f: Flight) => f.status === 'SCHEDULED' || f.status === 'BOARDING' || f.status === 'DELAYED';

/** Presenter: a pure function of its props, so it is trivial to test and reuse. */
export function FlightTable({ flights, timeMode, canOperate, pendingIds, onDelay, onCancel, onRestore }: FlightTableProps) {
  if (flights.length === 0) return <EmptyState title="No flights match the filters" />;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Flight</th>
            <th>Route</th>
            <th>Aircraft</th>
            <th>Departure</th>
            <th>Arrival</th>
            <th>Status</th>
            <th>Delay</th>
            {canOperate && <th className="table__actions">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => {
            const pending = Boolean(pendingIds[f.id]);
            return (
              <tr key={f.id} className={f.status === 'CANCELLED' ? 'is-muted' : undefined}>
                <td className="mono strong">{f.flightNumber}</td>
                <td>
                  <span className="route">
                    <span title={f.origin.city}>{f.origin.code}</span>
                    <span className="route__arrow" aria-hidden="true">→</span>
                    <span title={f.destination.city}>{f.destination.code}</span>
                  </span>
                  <span className="cell-sub">
                    {f.origin.city} – {f.destination.city}
                  </span>
                </td>
                <td>
                  <span className="mono">{f.aircraftReg}</span>
                  <span className="cell-sub">{f.aircraftType}</span>
                </td>
                <td className="mono">
                  {formatTime(f.estimatedDeparture, timeMode)}
                  {f.delayMinutes > 0 && <span className="cell-sub strike">{formatTime(f.scheduledDeparture, timeMode)}</span>}
                </td>
                <td className="mono">{formatTime(f.estimatedArrival, timeMode)}</td>
                <td>
                  <FlightStatusBadge status={f.status} />
                  {f.status === 'EN_ROUTE' && f.position && (
                    <span className="cell-sub">{Math.round(f.position.progress * 100)}% flown</span>
                  )}
                </td>
                <td>
                  {f.delayMinutes > 0 ? (
                    <>
                      <span className="text-warning">+{formatDuration(f.delayMinutes)}</span>
                      {f.delayCause && <span className="cell-sub">{DELAY_CAUSE_LABEL[f.delayCause]}</span>}
                    </>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                {canOperate && (
                  <td className="table__actions">
                    {f.status === 'CANCELLED' ? (
                      <Button size="sm" onClick={() => onRestore(f)} loading={pending}>
                        Restore
                      </Button>
                    ) : isEditable(f) ? (
                      <div className="btn-row">
                        <Button size="sm" onClick={() => onDelay(f)} disabled={pending}>
                          Delay
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => onCancel(f)} loading={pending}>
                          Cancel
                        </Button>
                      </div>
                    ) : null}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
