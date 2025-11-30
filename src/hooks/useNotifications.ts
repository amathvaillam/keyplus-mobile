import { useState, useEffect } from 'react';
import { NotificationsService, NotificationSettings } from '@/services/notifications.service';
import * as Notifications from 'expo-notifications';

export const useNotifications = () => {
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
    checkPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      const loadedSettings = await NotificationsService.getSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setHasPermission(status === 'granted');

    if (status === 'granted') {
      const token = await NotificationsService.getExpoPushToken();
      setExpoPushToken(token);
    }
  };

  const requestPermissions = async (): Promise<boolean> => {
    const granted = await NotificationsService.requestPermissions();
    setHasPermission(granted);

    if (granted) {
      const token = await NotificationsService.getExpoPushToken();
      setExpoPushToken(token);
    }

    return granted;
  };

  const toggleNotification = async (
    type: keyof NotificationSettings,
    enabled: boolean
  ): Promise<boolean> => {
    try {
      // Si on active une notification et qu'on n'a pas la permission, la demander
      if (enabled && !hasPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          return false;
        }
      }

      await NotificationsService.toggleNotificationType(type, enabled);

      // Mettre à jour l'état local
      if (settings) {
        setSettings({
          ...settings,
          [type]: enabled,
        });
      }

      return true;
    } catch (error) {
      console.error('Error toggling notification:', error);
      return false;
    }
  };

  const scheduleNotification = async (
    title: string,
    body: string,
    data?: any,
    trigger?: Notifications.NotificationTriggerInput
  ): Promise<string | null> => {
    try {
      if (!hasPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          return null;
        }
      }

      return await NotificationsService.scheduleLocalNotification(title, body, data, trigger);
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  };

  return {
    settings,
    isLoading,
    hasPermission,
    expoPushToken,
    requestPermissions,
    toggleNotification,
    scheduleNotification,
    refresh: loadSettings,
  };
};
