import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components';
import type { LoginCredentials } from '../model/types';

interface LoginFormProps {
  submitting: boolean;
  error: string | null;
  onSubmit: (credentials: LoginCredentials) => void;
}

/** Presenter: knows nothing about Redux or HTTP, it only renders and reports input. */
export function LoginForm({ submitting, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('dispatcher@skyops.test');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ email: email.trim(), password });
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span className="field__label">Email</span>
        <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="field">
        <span className="field__label">Password</span>
        <input
          className="input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" loading={submitting} disabled={!email || !password}>
        Sign in
      </Button>
    </form>
  );
}
