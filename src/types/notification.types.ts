export interface InboxNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  category: string;
  status: 'UNREAD' | 'READ' | 'ARCHIVED';
  actionUrl?: string;
  metadata?: Record<string, any>;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationGroup {
  title: string;
  data: InboxNotification[];
}
