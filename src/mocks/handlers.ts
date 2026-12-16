import { delay, http, HttpResponse } from 'msw';
import type { FlightChange, FlightsResponse } from '@/features/flights';
import type { NewWorkOrder, WorkOrderStatus } from '@/features/fleet';
import { getMockFailureRate, LATENCY_MS } from './config';
import { aircraft, legs, nextWorkOrderId, notifications, simNow, users, workOrders } from './db';
import { computeAircraft, computeFlights, currentDelayOf, freezeHoldDelay } from './simulation';

/**
 * REST API contract of the SkyOps backend, implemented with Mock Service Worker.
 * The frontend calls these URLs with plain fetch(); it cannot tell they are mocked.
 */

const latency = () => delay(LATENCY_MS[0] + Math.random() * (LATENCY_MS[1] - LATENCY_MS[0]));
const error = (status: number, message: string) => HttpResponse.json({ message }, { status });

/** Resolves the user from the Bearer token, or returns an error response. */
function authenticate(request: Request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  const user = users.find((u) => token === `mock-token-${u.id}`);
  return user ?? null;
}

function guard(request: Request, { write = false } = {}) {
  const user = authenticate(request);
  if (!user) return { response: error(401, 'Your session has expired. Please sign in again.') };
  if (write && user.role !== 'DISPATCHER') return { response: error(403, 'Only dispatchers can change operations.') };
  if (Math.random() < getMockFailureRate()) return { response: error(503, 'Ops server temporarily unavailable (simulated failure)') };
  return { user };
}

const publicUser = (u: (typeof users)[number]) => {
  const { password: _password, ...rest } = u;
  void _password;
  return rest;
};

export const handlers = [
  // ---- auth --------------------------------------------------------------
  http.post('/api/auth/login', async ({ request }) => {
    await latency();
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email.toLowerCase() === email?.toLowerCase() && u.password === password);
    if (!user) return error(401, 'Invalid email or password.');
    return HttpResponse.json({ token: `mock-token-${user.id}`, user: publicUser(user) });
  }),

  http.get('/api/me', async ({ request }) => {
    await latency();
    const user = authenticate(request);
    return user ? HttpResponse.json(publicUser(user)) : error(401, 'Not signed in');
  }),

  http.put('/api/me', async ({ request }) => {
    await latency();
    const g = guard(request);
    if (g.response) return g.response;
    const body = (await request.json()) as { name: string; phone: string; base: string };
    if (!body.name || body.name.trim().length < 3) return error(422, 'Name must have at least 3 characters.');
    Object.assign(g.user, { name: body.name.trim(), phone: body.phone ?? '', base: body.base });
    return HttpResponse.json(publicUser(g.user));
  }),

  // ---- flights -----------------------------------------------------------
  http.get('/api/flights', async ({ request }) => {
    await latency();
    const g = guard(request);
    if (g.response) return g.response;
    const now = simNow();
    const body: FlightsResponse = { asOf: new Date(now).toISOString(), flights: computeFlights(now) };
    return HttpResponse.json(body);
  }),

  http.patch('/api/flights/:id', async ({ request, params }) => {
    await latency();
    const g = guard(request, { write: true });
    if (g.response) return g.response;
    const leg = legs.find((l) => l.id === params.id);
    if (!leg) return error(404, 'Flight not found');
    const now = simNow();
    const current = computeFlights(now).find((f) => f.id === leg.id)!;
    const change = (await request.json()) as FlightChange;

    if (change.action === 'RESTORE') {
      leg.cancelled = false;
    } else if (current.status === 'EN_ROUTE' || current.status === 'LANDED') {
      return error(409, `${leg.flightNumber} has already departed.`);
    } else if (change.action === 'CANCEL') {
      leg.cancelled = true;
    } else if (change.action === 'DELAY') {
      if (!(change.minutes > 0 && change.minutes <= 600)) return error(422, 'Delay must be between 1 and 600 minutes.');
      leg.manualDelay = currentDelayOf(leg.id, now) + change.minutes;
      leg.cause = change.cause;
    }
    return HttpResponse.json(computeFlights(now).find((f) => f.id === leg.id));
  }),

  // ---- fleet -------------------------------------------------------------
  http.get('/api/aircraft', async ({ request }) => {
    await latency();
    const g = guard(request);
    if (g.response) return g.response;
    return HttpResponse.json(computeAircraft(simNow()));
  }),

  http.post('/api/aircraft/:reg/ground', async ({ request, params }) => {
    await latency();
    const g = guard(request, { write: true });
    if (g.response) return g.response;
    const ac = aircraft.find((a) => a.registration === params.reg);
    if (!ac) return error(404, 'Aircraft not found');
    const now = simNow();
    const view = computeAircraft(now).find((a) => a.registration === ac.registration)!;
    if (view.currentFlight) return error(409, `${ac.registration} is airborne on ${view.currentFlight}. Ground it after landing.`);
    const { reason } = (await request.json()) as { reason: string };
    ac.groundedAt = now;
    ac.groundedReason = reason || 'Unscheduled maintenance';
    return HttpResponse.json(computeAircraft(now).find((a) => a.registration === ac.registration));
  }),

  http.post('/api/aircraft/:reg/release', async ({ request, params }) => {
    await latency();
    const g = guard(request, { write: true });
    if (g.response) return g.response;
    const ac = aircraft.find((a) => a.registration === params.reg);
    if (!ac) return error(404, 'Aircraft not found');
    const now = simNow();
    freezeHoldDelay(ac.registration, now);
    ac.groundedAt = null;
    ac.groundedReason = null;
    return HttpResponse.json(computeAircraft(now).find((a) => a.registration === ac.registration));
  }),

  // ---- work orders -------------------------------------------------------
  http.get('/api/work-orders', async ({ request }) => {
    await latency();
    const g = guard(request);
    if (g.response) return g.response;
    return HttpResponse.json(workOrders);
  }),

  http.post('/api/work-orders', async ({ request }) => {
    await latency();
    const g = guard(request, { write: true });
    if (g.response) return g.response;
    const body = (await request.json()) as NewWorkOrder;
    if (!body.title || body.title.trim().length < 4) return error(422, 'Describe the task in at least 4 characters.');
    if (!aircraft.some((a) => a.registration === body.aircraftReg)) return error(422, 'Unknown aircraft.');
    const order = { id: nextWorkOrderId(), aircraftReg: body.aircraftReg, title: body.title.trim(), priority: body.priority, status: 'OPEN' as const, createdAt: new Date().toISOString() };
    workOrders.unshift(order);
    return HttpResponse.json(order, { status: 201 });
  }),

  http.patch('/api/work-orders/:id', async ({ request, params }) => {
    await latency();
    const g = guard(request, { write: true });
    if (g.response) return g.response;
    const order = workOrders.find((w) => w.id === params.id);
    if (!order) return error(404, 'Work order not found');
    const { status } = (await request.json()) as { status: WorkOrderStatus };
    order.status = status;
    return HttpResponse.json(order);
  }),

  // ---- notifications -----------------------------------------------------
  http.get('/api/notifications', async ({ request }) => {
    await latency();
    const g = guard(request);
    if (g.response) return g.response;
    return HttpResponse.json(notifications);
  }),
];
