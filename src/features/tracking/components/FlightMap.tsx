import { memo } from 'react';
import type { Airport, Flight } from '@/features/flights';
import { DEFAULT_LABEL_OFFSET, GRATICULE_PATH, LABEL_OFFSET, LAND_PATH, MAP_HEIGHT, MAP_WIDTH, project, routePath } from '../model/projection';

type AirborneFlight = Flight & { position: NonNullable<Flight['position']> };

interface FlightMapProps {
  airports: Airport[];
  flights: AirborneFlight[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const AIRCRAFT_ICON = 'M0 -9 L1.6 -3 L8 1 L8 2.6 L1.6 0.9 L1.2 5.6 L3.4 7.4 L3.4 8.6 L0 7.6 L-3.4 8.6 L-3.4 7.4 L-1.2 5.6 L-1.6 0.9 L-8 2.6 L-8 1 L-1.6 -3 Z';

/** Static background, memoised so it is drawn once and never re-rendered by polling. */
const Basemap = memo(function Basemap() {
  return (
    <g aria-hidden="true">
      <rect width={MAP_WIDTH} height={MAP_HEIGHT} className="map__ocean" />
      <path d={GRATICULE_PATH} className="map__graticule" />
      <path d={LAND_PATH} className="map__land" />
    </g>
  );
});

/**
 * Presenter: draws the map from props only.
 * Aircraft move smoothly between polls thanks to a CSS transition on `transform`.
 */
export function FlightMap({ airports, flights, selectedId, onSelect }: FlightMapProps) {
  const selected = flights.find((f) => f.id === selectedId) ?? null;

  return (
    <svg className="map" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={`Live map with ${flights.length} aircraft airborne`} onClick={() => onSelect(null)}>
      <Basemap />
      <g className="map__routes">
        {flights.map((f) => (
          <path key={f.id} d={routePath(f.origin, f.destination)} className={`map__route ${f.id === selectedId ? 'is-selected' : ''}`} />
        ))}
      </g>
      {selected && (
        <path
          className="map__flown"
          d={routePath(selected.origin, selected.position)}
        />
      )}
      <g className="map__airports">
        {airports.map((a) => {
          const [x, y] = project(a.lat, a.lon);
          const label = LABEL_OFFSET[a.code] ?? DEFAULT_LABEL_OFFSET;
          return (
            <g key={a.code} transform={`translate(${x} ${y})`}>
              <circle r="3.5" className="map__airport" />
              <text x={label.dx} y={label.dy} textAnchor={label.anchor} className="map__airport-label">
                {a.code}
              </text>
            </g>
          );
        })}
      </g>
      <g className="map__aircraft-layer">
        {flights.map((f) => {
          const [x, y] = project(f.position.lat, f.position.lon);
          const isSel = f.id === selectedId;
          return (
            <g
              key={f.id}
              className={`map__aircraft ${isSel ? 'is-selected' : ''} ${f.delayMinutes > 15 ? 'is-late' : ''}`}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(f.id);
              }}
              role="button"
              tabIndex={0}
              aria-label={`${f.flightNumber} ${f.origin.code} to ${f.destination.code}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelect(f.id);
              }}
            >
              <circle r="12" className="map__hit" />
              <path d={AIRCRAFT_ICON} transform={`rotate(${f.position.heading})`} className="map__plane" />
              {isSel && (
                <text x="12" y="4" className="map__callsign">
                  {f.flightNumber}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
