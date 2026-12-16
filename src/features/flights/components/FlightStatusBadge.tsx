import { Badge } from '@/shared/components';
import type { BadgeTone } from '@/shared/components';
import { FLIGHT_STATUS_LABEL } from '../model/types';
import type { FlightStatus } from '../model/types';

const TONE: Record<FlightStatus, BadgeTone> = {
  SCHEDULED: 'neutral',
  BOARDING: 'info',
  DELAYED: 'warning',
  EN_ROUTE: 'accent',
  LANDED: 'success',
  CANCELLED: 'danger',
};

export function FlightStatusBadge({ status }: { status: FlightStatus }) {
  return <Badge tone={TONE[status]}>{FLIGHT_STATUS_LABEL[status]}</Badge>;
}
