import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { allNotificationsRead, notificationRead } from '../model/notificationsSlice';
import { selectAllNotifications, selectUnreadCount } from '../model/selectors';
import { NotificationItem } from './NotificationItem';

/** Top-bar bell with unread counter and a dropdown of the latest alerts. */
export function NotificationBell() {
  const dispatch = useDispatch();
  const unread = useSelector(selectUnreadCount);
  const latest = useSelector(selectAllNotifications).slice(0, 6);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div className="bell" ref={ref}>
      <button className="icon-btn bell__btn" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 15.4A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6zm0 18a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 21z" fill="currentColor" />
        </svg>
        {unread > 0 && <span className="bell__count">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="bell__panel" role="dialog" aria-label="Latest alerts">
          <div className="bell__head">
            <strong>Ops alerts</strong>
            {unread > 0 && (
              <button className="link" onClick={() => dispatch(allNotificationsRead())}>
                Mark all read
              </button>
            )}
          </div>
          {latest.length === 0 ? (
            <p className="muted bell__empty">No alerts yet.</p>
          ) : (
            <ul className="notif-list">
              {latest.map((n) => (
                <NotificationItem key={n.id} n={n} onRead={(id) => dispatch(notificationRead(id))} />
              ))}
            </ul>
          )}
          <Link className="bell__all" to="/notifications" onClick={() => setOpen(false)}>
            View all alerts
          </Link>
        </div>
      )}
    </div>
  );
}
