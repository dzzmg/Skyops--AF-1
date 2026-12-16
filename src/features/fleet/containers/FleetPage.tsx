import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AsyncBoundary, Banner, Card, Dialog, PageHeader } from '@/shared/components';
import { selectCanOperate } from '@/features/auth';
import { useFleet } from '../hooks/useFleet';
import type { FleetDispatch } from '../hooks/useFleet';
import { createWorkOrder, fleetActionErrorDismissed, groundAircraft, releaseAircraft, setWorkOrderStatus } from '../model/fleetSlice';
import type { FleetState } from '../model/fleetSlice';
import { selectFleetActionError, selectFleetPending, selectOpenWorkOrderCounts, selectWorkOrdersForAircraft } from '../model/selectors';
import { AircraftCard } from '../components/AircraftCard';
import { GroundForm } from '../components/GroundForm';
import { WorkOrderForm } from '../components/WorkOrderForm';
import { WorkOrderList } from '../components/WorkOrderList';

type State = { fleet: FleetState };

export function FleetPage() {
  const dispatch = useDispatch<FleetDispatch>();
  const { aircraft, status, error, workOrdersStatus, workOrdersError, retry } = useFleet();
  const canOperate = useSelector(selectCanOperate);
  const pending = useSelector(selectFleetPending);
  const actionError = useSelector(selectFleetActionError);
  const openCounts = useSelector(selectOpenWorkOrderCounts);

  const [selectedReg, setSelectedReg] = useState<string | null>(null);
  const [groundTarget, setGroundTarget] = useState<string | null>(null);
  const orders = useSelector((s: State) => selectWorkOrdersForAircraft(s, selectedReg));
  const grounded = aircraft.filter((a) => a.status === 'GROUNDED').length;

  return (
    <>
      <PageHeader
        title="Fleet & maintenance"
        subtitle={status === 'succeeded' ? `${aircraft.length} aircraft · ${grounded} grounded` : 'Loading fleet…'}
      />
      {actionError && (
        <Banner tone="danger">
          {actionError}{' '}
          <button className="link" onClick={() => dispatch(fleetActionErrorDismissed())}>
            Dismiss
          </button>
        </Banner>
      )}
      <div className="split">
        <Card title="Aircraft">
          <AsyncBoundary status={status} error={error} onRetry={retry} loadingLabel="Loading fleet…">
            <div className="aircraft-grid">
              {aircraft.map((a) => (
                <AircraftCard
                  key={a.registration}
                  aircraft={a}
                  openWorkOrders={openCounts[a.registration] ?? 0}
                  selected={selectedReg === a.registration}
                  canOperate={canOperate}
                  pending={Boolean(pending[a.registration])}
                  onSelect={() => setSelectedReg((r) => (r === a.registration ? null : a.registration))}
                  onGround={() => setGroundTarget(a.registration)}
                  onRelease={() => dispatch(releaseAircraft({ registration: a.registration }))}
                />
              ))}
            </div>
          </AsyncBoundary>
        </Card>
        <Card
          title={selectedReg ? `Work orders · ${selectedReg}` : 'All work orders'}
          actions={
            selectedReg && (
              <button className="link" onClick={() => setSelectedReg(null)}>
                Show all
              </button>
            )
          }
        >
          {canOperate && aircraft.length > 0 && (
            <WorkOrderForm
              key={selectedReg ?? 'all'}
              registrations={aircraft.map((a) => a.registration)}
              defaultReg={selectedReg}
              submitting={Boolean(pending['new-work-order'])}
              onSubmit={(o) => dispatch(createWorkOrder(o))}
            />
          )}
          <AsyncBoundary status={workOrdersStatus} error={workOrdersError} onRetry={retry} loadingLabel="Loading work orders…">
            <WorkOrderList orders={orders} canOperate={canOperate} pending={pending} onAdvance={(o, next) => dispatch(setWorkOrderStatus({ id: o.id, status: next }))} />
          </AsyncBoundary>
        </Card>
      </div>
      <Dialog open={groundTarget !== null} title={`Ground ${groundTarget ?? ''}`} onClose={() => setGroundTarget(null)}>
        {groundTarget && (
          <GroundForm
            registration={groundTarget}
            onCancel={() => setGroundTarget(null)}
            onSubmit={(reason) => {
              dispatch(groundAircraft({ registration: groundTarget, reason }));
              setGroundTarget(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
