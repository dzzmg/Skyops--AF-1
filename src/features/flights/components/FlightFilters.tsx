import { FLIGHT_STATUS_LABEL } from '../model/types';
import type { FlightFilter, FlightStatus } from '../model/types';

interface FlightFiltersProps {
  filter: FlightFilter;
  airports: string[];
  onChange: (filter: FlightFilter) => void;
}

const STATUSES = Object.keys(FLIGHT_STATUS_LABEL) as FlightStatus[];

export function FlightFilters({ filter, airports, onChange }: FlightFiltersProps) {
  return (
    <div className="toolbar" role="search">
      <input
        className="input toolbar__search"
        type="search"
        placeholder="Search flight, registration or city…"
        aria-label="Search flights"
        value={filter.query}
        onChange={(e) => onChange({ ...filter, query: e.target.value })}
      />
      <select
        className="input"
        aria-label="Filter by status"
        value={filter.status}
        onChange={(e) => onChange({ ...filter, status: e.target.value as FlightFilter['status'] })}
      >
        <option value="ALL">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {FLIGHT_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <select
        className="input"
        aria-label="Filter by airport"
        value={filter.airport}
        onChange={(e) => onChange({ ...filter, airport: e.target.value })}
      >
        <option value="ALL">All airports</option>
        {airports.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
    </div>
  );
}
