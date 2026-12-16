import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components';
import type { ProfileUpdate, User } from '../model/types';

interface ProfileFormProps {
  user: User;
  saving: boolean;
  saved: boolean;
  error: string | null;
  onSave: (update: ProfileUpdate) => void;
}

const BASES = ['LHR', 'FRA', 'CDG', 'DXB', 'ATH', 'IST'];

export function ProfileForm({ user, saving, saved, error, onSave }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [base, setBase] = useState(user.base);
  const dirty = name !== user.name || phone !== user.phone || base !== user.base;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({ name: name.trim(), phone: phone.trim(), base });
  };

  return (
    <form className="form" onSubmit={submit}>
      <label className="field">
        <span className="field__label">Full name</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={3} />
      </label>
      <label className="field">
        <span className="field__label">Phone</span>
        <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">Home base</span>
        <select className="input" value={base} onChange={(e) => setBase(e.target.value)}>
          {BASES.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </label>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      {saved && !dirty && <p className="form__success">Profile saved.</p>}
      <Button type="submit" variant="primary" loading={saving} disabled={!dirty || name.trim().length < 3}>
        Save changes
      </Button>
    </form>
  );
}
