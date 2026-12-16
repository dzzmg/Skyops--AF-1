/**
 * Public API of the notifications feature.
 * Producers of alerts only need `notificationAdded`; they never import the UI.
 */
export { notificationsReducer, notificationAdded, fetchNotifications } from './model/notificationsSlice';
export type { NotificationsState } from './model/notificationsSlice';
export { selectUnreadCount, selectAllNotifications } from './model/selectors';
export type { OpsNotification, NotificationSeverity, NewNotification } from './model/types';
export { NotificationBell } from './components/NotificationBell';
export { NotificationsPage } from './containers/NotificationsPage';
