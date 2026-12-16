import { formatAltitude, formatDuration, formatSpeed, formatTime } from '@/shared/utils';
import type { AltitudeUnit, SpeedUnit, TimeMode } from '@/shared/utils';
import { DELAY_CAUSE_LABEL } from '@/features/flights';
import type { Flight } from '@/features/flights';

interface FlightInfoPanelProps {
  flight: Flight & { position: NonNullable<Flight['position']> };
  asOf: string | null;
  units: { speed: SpeedUnit; altitude: AltitudeUnit; time: TimeMode };
}

export function FlightInfoPanel({ flight: f, asOf, units }: FlightInfoPanelProps) {
  const remaining = asOf ? (Date.parse(f.estimatedArrival) - Date.parse(asOf)) / 60000 : null;
  return (
    <div className="flight-info">
      <div className="flight-info__head">
        <span className="mono strong flight-info__no">{f.flightNumber}</span>
        <span className="muted">
          {f.aircraftType} · <span className="mono">{f.aircraftReg}</span>
        </span>
      </div>
      <div className="flight-info__route">
        <div>
          <div className="flight-info__code">{f.origin.code}</div>
          <div className="muted">{f.origin.city}</div>
          <div className="mono">{formatTime(f.estimatedDeparture, units.time)}</div>
        </div>
        <div className="flight-info__progress" aria-label={`${Math.round(f.position.progress * 100)} percent flown`}>
          <div className="progress">
            <div className="progress__bar" style={{ width: `${f.position.progress * 100}%` }} />
          </div>
          <span className="muted">{remaining !== null ? `${formatDuration(remaining)} remaining` : ''}</span>
        </div>
        <div className="align-right">
          <div className="flight-info__code">{f.destination.code}</div>
          <div className="muted">{f.destination.city}</div>
          <div className="mono">{formatTime(f.estimatedArrival, units.time)}</div>
        </div>
      </div>
      <dl className="details details--3">
        <div>
          <dt>Altitude</dt>
          <dd className="mono">{formatAltitude(f.position.altitudeFt, units.altitude)}</dd>
        </div>
        <div>
          <dt>Ground speed</dt>
          <dd className="mono">{formatSpeed(f.position.groundSpeedKt, units.speed)}</dd>
        </div>
        <div>
          <dt>Heading</dt>
          <dd className="mono">{String(Math.round(f.position.heading)).padStart(3, '0')}°</dd>
        </div>
        <div>
          <dt>Captain</dt>
          <dd>{f.captain}</dd>
        </div>
        <div>
          <dt>Delay</dt>
          <dd>{f.delayMinutes > 0 ? `+${formatDuration(f.delayMinutes)}${f.delayCause ? ` (${DELAY_CAUSE_LABEL[f.delayCause]})` : ''}` : 'On time'}</dd>
        </div>
        <div>
          <dt>Position</dt>
          <dd className="mono">
            {f.position.lat.toFixed(2)}, {f.position.lon.toFixed(2)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
