import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { AsyncBoundary, Banner, Card, EmptyState, PageHeader } from '@/shared/components';
import { formatTime } from '@/shared/utils';
import { selectAirborneFlights, useFlights } from '@/features/flights';
import type { Airport } from '@/features/flights';
import { useSettings } from '@/features/settings';
import { FlightMap } from '../components/FlightMap';
import { FlightInfoPanel } from '../components/FlightInfoPanel';

export function LiveMapPage() {
  const { flights, status, error, refreshError, asOf, retry } = useFlights();
  const airborne = useSelector(selectAirborneFlights);
  const { settings } = useSettings();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const airports = useMemo(() => {
    const map = new Map<string, Airport>();
    for (const f of flights) {
      map.set(f.origin.code, f.origin);
      map.set(f.destination.code, f.destination);
    }
    return [...map.values()];
  }, [flights]);

  // The selected aircraft may land between polls: fall back to "nothing selected".
  const selected = airborne.find((f) => f.id === selectedId) ?? null;

  return (
    <>
      <PageHeader
        title="Live tracking"
        subtitle={asOf ? `${airborne.length} aircraft airborne · ops clock ${formatTime(asOf, settings.timeMode)}` : 'Connecting…'}
      />
      {refreshError && <Banner>Position feed interrupted ({refreshError}). Positions are frozen at the last update.</Banner>}
      <AsyncBoundary status={status} error={error} onRetry={retry} loadingLabel="Connecting to position feed…">
        <div className="map-layout">
          <Card className="map-card">
            <FlightMap airports={airports} flights={airborne} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
          </Card>
          <Card title={selected ? 'Selected flight' : 'Airborne'}>
            {selected ? (
              <>
                <FlightInfoPanel flight={selected} asOf={asOf} units={{ speed: settings.speedUnit, altitude: settings.altitudeUnit, time: settings.timeMode }} />
                <button className="link" onClick={() => setSelectedId(null)}>
                  ← All airborne flights
                </button>
              </>
            ) : airborne.length === 0 ? (
              <EmptyState title="No aircraft airborne">Departures will appear here as they take off.</EmptyState>
            ) : (
              <ul className="airborne-list">
                {airborne.map((f) => (
                  <li key={f.id}>
                    <button className="airborne-list__btn" onClick={() => setSelectedId(f.id)}>
                      <span className="mono strong">{f.flightNumber}</span>
                      <span className="mono">
                        {f.origin.code} → {f.destination.code}
                      </span>
                      <span className="progress progress--mini" aria-hidden="true">
                        <span className="progress__bar" style={{ width: `${f.position.progress * 100}%` }} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </AsyncBoundary>
    </>
  );
}
