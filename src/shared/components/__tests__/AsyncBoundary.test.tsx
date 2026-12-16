import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AsyncBoundary } from '../AsyncBoundary';

describe('AsyncBoundary', () => {
  it('shows a spinner while loading', () => {
    render(<AsyncBoundary status="loading" error={null}>data</AsyncBoundary>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(screen.queryByText('data')).not.toBeInTheDocument();
  });

  it('shows the error and lets the user retry', async () => {
    const retry = vi.fn();
    render(
      <AsyncBoundary status="failed" error="Server down" onRetry={retry}>
        data
      </AsyncBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Server down');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('renders children on success', () => {
    render(<AsyncBoundary status="succeeded" error={null}>data</AsyncBoundary>);
    expect(screen.getByText('data')).toBeInTheDocument();
  });
});
