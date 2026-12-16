import { Badge, Button, EmptyState } from '@/shared/components';
import type { BadgeTone } from '@/shared/components';
import { formatRelative } from '@/shared/utils';
import { WORK_ORDER_STATUS_LABEL } from '../model/types';
import type { WorkOrder, WorkOrderPriority, WorkOrderStatus } from '../model/types';

const PRIORITY_TONE: Record<WorkOrderPriority, BadgeTone> = { LOW: 'neutral', MEDIUM: 'info', HIGH: 'warning', AOG: 'danger' };
const NEXT: Record<WorkOrderStatus, WorkOrderStatus | null> = { OPEN: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: null };
const NEXT_LABEL: Record<WorkOrderStatus, string> = { OPEN: 'Start', IN_PROGRESS: 'Complete', DONE: '' };

interface WorkOrderListProps {
  orders: WorkOrder[];
  canOperate: boolean;
  pending: Record<string, true>;
  onAdvance: (order: WorkOrder, next: WorkOrderStatus) => void;
}

export function WorkOrderList({ orders, canOperate, pending, onAdvance }: WorkOrderListProps) {
  if (orders.length === 0) return <EmptyState title="No work orders">Nothing is scheduled for this aircraft.</EmptyState>;
  return (
    <ul className="wo-list">
      {orders.map((o) => {
        const next = NEXT[o.status];
        return (
          <li key={o.id} className={`wo ${o.status === 'DONE' ? 'is-done' : ''}`}>
            <div className="wo__main">
              <span className="wo__title">{o.title}</span>
              <span className="cell-sub">
                <span className="mono">{o.aircraftReg}</span> · {formatRelative(o.createdAt)} · {WORK_ORDER_STATUS_LABEL[o.status]}
              </span>
            </div>
            <Badge tone={PRIORITY_TONE[o.priority]}>{o.priority}</Badge>
            {canOperate && next && (
              <Button size="sm" loading={Boolean(pending[o.id])} onClick={() => onAdvance(o, next)}>
                {NEXT_LABEL[o.status]}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
