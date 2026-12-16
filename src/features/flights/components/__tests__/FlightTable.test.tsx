import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeFlight } from '@/test/fixtures';
import { FlightTable } from '../FlightTable';

const handlers = { onDelay: vi.fn(), onCancel: vi.fn(), onRestore: vi.fn() };

describe('FlightTable (presenter)', () => {
  it('renders flights and fires callbacks; it has no knowledge of Redux', async () => {
    const flight = makeFlight({ delayMinutes: 25, delayCause: 'ATC', status: 'DELAYED' });
    render(<FlightTable flights={[flight]} timeMode="UTC" canOperate pendingIds={{}} {...handlers} />);
    expect(screen.getByText('SKX100')).toBeInTheDocument();
    expect(screen.getByText('Delayed')).toBeInTheDocument();
    expect(screen.getByText('Air traffic control')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(handlers.onCancel).toHaveBeenCalledWith(flight);
  });

  it('hides operator actions for read-only users', () => {
    render(<FlightTable flights={[makeFlight()]} timeMode="UTC" canOperate={false} pendingIds={{}} {...handlers} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
