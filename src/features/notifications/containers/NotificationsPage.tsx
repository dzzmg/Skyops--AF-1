import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { AsyncBoundary, Button, Card, EmptyState, PageHeader } from '@/shared/components';
import { allNotificationsRead, fetchNotifications, notificationRead, notificationsCleared } from '../model/notificationsSlice';
import type { NotificationsState } from '../model/notificationsSlice';
import { selectAllNotifications, selectNotificationsError, selectNotificationsStatus, selectUnreadCount } from '../model/selectors';
import type { NotificationSeverity } from '../model/types';
import { NotificationItem } from '../components/NotificationItem';

type Filter = 'ALL' | NotificationSeverity;

export function NotificationsPage() {
  const dispatch = useDispatch<ThunkDispatch<{ notifications: NotificationsState }, unknown, UnknownAction>>();
  const all = useSelector(selectAllNotifications);
  const unread = useSelector(selectUnreadCount);
  const status = useSelector(selectNotificationsStatus);
  const error = useSelector(selectNotificationsError);
  const [filter, setFilter] = useState<Filter>('ALL');
  const list = filter === 'ALL' ? all : all.filter((n) => n.severity === filter);

  return (
    <>
      <PageHeader
        title="Ops alerts"
        subtitle={`${unread} unread of ${all.length}`}
        actions={
          <div className="btn-row">
            <Button onClick={() => dispatch(allNotificationsRead())} disabled={unread === 0}>
              Mark all read
            </Button>
            <Button variant="ghost" onClick={() => dispatch(notificationsCleared())} disabled={all.length === 0}>
              Clear
            </Button>
          </div>
        }
      />
      <Card>
        <div className="segmented segmented--compact" role="tablist" aria-label="Severity">
          {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as Filter[]).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={`segmented__option ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'ALL' ? 'All' : f[0] + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <AsyncBoundary status={status === 'idle' ? 'loading' : status} error={error} onRetry={() => dispatch(fetchNotifications())}>
          {list.length === 0 ? (
            <EmptyState title="No alerts">Alerts appear here when flights or aircraft change state.</EmptyState>
          ) : (
            <ul className="notif-list notif-list--page">
              {list.map((n) => (
                <NotificationItem key={n.id} n={n} onRead={(id) => dispatch(notificationRead(id))} />
              ))}
            </ul>
          )}
        </AsyncBoundary>
      </Card>
    </>
  );
}
