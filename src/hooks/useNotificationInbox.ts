import { useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationRepository } from '../repositories/NotificationRepository';
import { socketService } from '../services/socket.service';
import { InboxNotification, NotificationGroup } from '../types/notification.types';
import { useTranslation } from './useTranslation';

const QUERY_KEY = 'notification-inbox';
const UNREAD_COUNT_KEY = 'notification-unread-count';

export const useNotificationInbox = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  // Fetch notifications
  const {
    data: notifications,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEY],
    queryFn: () => notificationRepository.getAll({ limit: 100 }),
    staleTime: 30 * 1000,
  });

  // Fetch unread count
  const { data: unreadCount } = useQuery({
    queryKey: [UNREAD_COUNT_KEY],
    queryFn: () => notificationRepository.getUnreadCount(),
    staleTime: 15 * 1000,
  });

  // Socket listener pour temps réel
  useEffect(() => {
    const handleNewNotification = () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY] });
    };

    socketService.on('notification:new', handleNewNotification);
    return () => {
      socketService.off('notification:new', handleNewNotification);
    };
  }, [queryClient]);

  // Mark single as read
  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationRepository.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY] });
    },
  });

  // Mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationRepository.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [UNREAD_COUNT_KEY] });
    },
  });

  // Grouper par date
  const groupedNotifications = useMemo((): NotificationGroup[] => {
    if (!notifications?.length) return [];
    const now = new Date();
    const today = now.toDateString();
    const yesterday = new Date(now.getTime() - 86400000).toDateString();

    const groups: Record<string, InboxNotification[]> = {};
    const todayLabel = t('notifications.today');
    const yesterdayLabel = t('notifications.yesterday');
    const earlierLabel = t('notifications.earlier');

    notifications.forEach((notif) => {
      const dateStr = new Date(notif.createdAt).toDateString();
      let label: string;
      if (dateStr === today) label = todayLabel;
      else if (dateStr === yesterday) label = yesterdayLabel;
      else label = earlierLabel;

      if (!groups[label]) groups[label] = [];
      groups[label].push(notif);
    });

    // Ordre : Aujourd'hui, Hier, Plus ancien
    const order = [todayLabel, yesterdayLabel, earlierLabel];
    return order
      .filter((label) => groups[label]?.length)
      .map((title) => ({ title, data: groups[title] }));
  }, [notifications, t]);

  return {
    notifications: notifications ?? [],
    groupedNotifications,
    unreadCount: unreadCount ?? 0,
    isLoading,
    error,
    refetch,
    markAsRead: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    isMarkingAllRead: markAllAsReadMutation.isPending,
  };
};
