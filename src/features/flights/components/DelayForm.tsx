import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components';
import { DELAY_CAUSE_LABEL } from '../model/types';
import type { DelayCause, Flight } from '../model/types';

interface DelayFormProps {
  flight: Flight;
  onSubmit: (minutes: number, cause: DelayCause) => void;
  onCancel: () => void;
}

const MINUTES = [15, 30, 45, 60, 90, 120];
const CAUSES = Object.keys(DELAY_CAUSE_LABEL) as DelayCause[];

export function DelayForm({ flight, onSubmit, onCancel }: DelayFormProps) {
  const [minutes, setMinutes] = useState(30);
  const [cause, setCause] = useState<DelayCause>('WEATHER');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(minutes, cause);
  };

  return (
    <form className="form" onSubmit={submit}>
      <p className="muted">
        {flight.flightNumber} · {flight.origin.code} → {flight.destination.code}. Current delay: {flight.delayMinutes} min.
      </p>
      <label className="field">
        <span className="field__label">Additional delay</span>
        <select className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
          {MINUTES.map((m) => (
            <option key={m} value={m}>
              +{m} min
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field__label">Cause</span>
        <select className="input" value={cause} onChange={(e) => setCause(e.target.value as DelayCause)}>
          {CAUSES.map((c) => (
            <option key={c} value={c}>
              {DELAY_CAUSE_LABEL[c]}
            </option>
          ))}
        </select>
      </label>
      <div className="btn-row btn-row--end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Close
        </Button>
        <Button type="submit" variant="primary">
          Apply delay
        </Button>
      </div>
    </form>
  );
}
