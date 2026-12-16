import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components';

const PRESETS = ['Bird strike inspection', 'Engine oil pressure warning', 'Hydraulic leak', 'Cabin pressurisation fault', 'Tyre change required'];

export function GroundForm({ registration, onSubmit, onCancel }: { registration: string; onSubmit: (reason: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState(PRESETS[0]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(reason.trim());
  };
  return (
    <form className="form" onSubmit={submit}>
      <p className="muted">
        Grounding <strong className="mono">{registration}</strong> blocks it for an estimated 3-hour repair. Its next flights are delayed (cause: maintenance) until it returns to service.
      </p>
      <label className="field">
        <span className="field__label">Reason</span>
        <input className="input" list="ground-reasons" value={reason} onChange={(e) => setReason(e.target.value)} required minLength={4} />
        <datalist id="ground-reasons">
          {PRESETS.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </label>
      <div className="btn-row btn-row--end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Close
        </Button>
        <Button type="submit" variant="danger" disabled={reason.trim().length < 4}>
          Ground aircraft
        </Button>
      </div>
    </form>
  );
}
