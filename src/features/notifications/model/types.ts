export type NotificationSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface OpsNotification {
  id: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export type NewNotification = Pick<OpsNotification, 'severity' | 'title' | 'message'>;
