import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components';
import { PRIORITY_LABEL } from '../model/types';
import type { NewWorkOrder, WorkOrderPriority } from '../model/types';

interface WorkOrderFormProps {
  registrations: string[];
  defaultReg: string | null;
  submitting: boolean;
  onSubmit: (order: NewWorkOrder) => void;
}

export function WorkOrderForm({ registrations, defaultReg, submitting, onSubmit }: WorkOrderFormProps) {
  const [aircraftReg, setAircraftReg] = useState(defaultReg ?? registrations[0] ?? '');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<WorkOrderPriority>('MEDIUM');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ aircraftReg, title: title.trim(), priority });
    setTitle('');
  };

  return (
    <form className="form form--inline" onSubmit={submit}>
      <select className="input" aria-label="Aircraft" value={aircraftReg} onChange={(e) => setAircraftReg(e.target.value)}>
        {registrations.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <input className="input grow" aria-label="Task" placeholder="New task, e.g. Replace left brake unit" value={title} onChange={(e) => setTitle(e.target.value)} />
      <select className="input" aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as WorkOrderPriority)}>
        {(Object.keys(PRIORITY_LABEL) as WorkOrderPriority[]).map((p) => (
          <option key={p} value={p}>
            {p === 'AOG' ? 'AOG' : PRIORITY_LABEL[p]}
          </option>
        ))}
      </select>
      <Button type="submit" variant="primary" loading={submitting} disabled={title.trim().length < 4 || !aircraftReg}>
        Add
      </Button>
    </form>
  );
}
