import { formatRelative } from '@/shared/utils';
import type { OpsNotification } from '../model/types';

export function NotificationItem({ n, onRead }: { n: OpsNotification; onRead: (id: string) => void }) {
  return (
    <li className={`notif notif--${n.severity.toLowerCase()} ${n.read ? 'is-read' : ''}`}>
      <button className="notif__btn" onClick={() => onRead(n.id)}>
        <span className="notif__dot" aria-hidden="true" />
        <span className="notif__body">
          <span className="notif__title">{n.title}</span>
          <span className="notif__msg">{n.message}</span>
          <span className="notif__time">{formatRelative(n.createdAt)}</span>
        </span>
      </button>
    </li>
  );
}
