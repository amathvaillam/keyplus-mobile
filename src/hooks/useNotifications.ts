import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { NotificationsService, NotificationSettings } from '@/services/notifications.service';

// Conditional import for native only
let Notifications: any = null;
if (Platform.OS !== 'web') {
  Notifications = require('expo-notifications');
}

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
    if (Platform.OS === 'web') {
      if ('Notification' in window) {
        setHasPermission(window.Notification.permission === 'granted');
      }
      return;
    }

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
      if (enabled && !hasPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          return false;
        }
      }

      await NotificationsService.toggleNotificationType(type, enabled);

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
    trigger?: any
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
