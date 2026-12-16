import { Badge, Button } from '@/shared/components';
import type { Aircraft } from '../model/types';

interface AircraftCardProps {
  aircraft: Aircraft;
  openWorkOrders: number;
  selected: boolean;
  canOperate: boolean;
  pending: boolean;
  onSelect: () => void;
  onGround: () => void;
  onRelease: () => void;
}

export function AircraftCard({ aircraft: a, openWorkOrders, selected, canOperate, pending, onSelect, onGround, onRelease }: AircraftCardProps) {
  const grounded = a.status === 'GROUNDED';
  const airborne = a.currentFlight !== null;

  return (
    <article className={`aircraft ${selected ? 'is-selected' : ''} ${grounded ? 'is-grounded' : ''}`}>
      <button className="aircraft__main" onClick={onSelect} aria-pressed={selected}>
        <div className="aircraft__head">
          <span className="mono strong aircraft__reg">{a.registration}</span>
          {grounded ? <Badge tone="danger">Grounded</Badge> : airborne ? <Badge tone="accent">In flight</Badge> : <Badge tone="success">Available</Badge>}
        </div>
        <div className="aircraft__type">{a.type}</div>
        <dl className="aircraft__facts">
          <div>
            <dt>Where</dt>
            <dd>{airborne ? a.currentFlight : (a.location ?? '—')}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{a.totalHours.toLocaleString('en-US')}</dd>
          </div>
          <div>
            <dt>Open WOs</dt>
            <dd className={openWorkOrders > 0 ? 'text-warning' : undefined}>{openWorkOrders}</dd>
          </div>
        </dl>
        {grounded && a.groundedReason && <p className="aircraft__reason">{a.groundedReason}</p>}
      </button>
      {canOperate && (
        <div className="aircraft__actions">
          {grounded ? (
            <Button size="sm" variant="primary" loading={pending} onClick={onRelease}>
              Return to service
            </Button>
          ) : (
            <Button
              size="sm"
              variant="danger"
              loading={pending}
              disabled={airborne}
              title={airborne ? 'Cannot ground an aircraft while it is airborne' : undefined}
              onClick={onGround}
            >
              Ground aircraft
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
