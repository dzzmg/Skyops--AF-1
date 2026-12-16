import { createSelector } from '@reduxjs/toolkit';
import { notificationsAdapter } from './notificationsSlice';
import type { NotificationsState } from './notificationsSlice';

type State = { notifications: NotificationsState };

const base = notificationsAdapter.getSelectors((s: State) => s.notifications);

export const selectAllNotifications = base.selectAll;
export const selectUnreadCount = createSelector([selectAllNotifications], (list) => list.filter((n) => !n.read).length);
export const selectNotificationsStatus = (s: State) => s.notifications.status;
export const selectNotificationsError = (s: State) => s.notifications.error;
