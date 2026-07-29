import { apiClient } from '../api/client';
import { InboxNotification } from '../types/notification.types';

export interface NotificationFilters {
  status?: 'UNREAD' | 'READ' | 'ALL';
  priority?: string;
  category?: string;
  limit?: number;
  offset?: number;
}

export class NotificationRepository {
  async getAll(filters?: NotificationFilters): Promise<InboxNotification[]> {
    const response = await apiClient.get<InboxNotification[]>('/notifications', {
      params: filters,
    });
    return response.data ?? [];
  }

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<{ count: number }>('/notifications/unread-count');
    return response.data?.count ?? 0;
  }

  async markAsRead(notificationId: string): Promise<void> {
    await apiClient.patch(`/notifications/${notificationId}/read`);
  }

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  }

  async delete(notificationId: string): Promise<void> {
    await apiClient.delete(`/notifications/${notificationId}`);
  }
}

export const notificationRepository = new NotificationRepository();
