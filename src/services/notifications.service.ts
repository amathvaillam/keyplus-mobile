import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const NOTIFICATION_SETTINGS_KEY = '@notification_settings';

export interface NotificationSettings {
  invitations: boolean;
  vehicles: boolean;
  parking: boolean;
  security: boolean;
  general: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  invitations: true,
  vehicles: true,
  parking: true,
  security: true,
  general: true,
};

// Configuration du comportement des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationsService {
  /**
   * Demande les permissions pour les notifications
   */
  static async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      console.log('Les notifications ne fonctionnent pas sur un simulateur/émulateur');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    return true;
  }

  /**
   * Obtient le token Expo Push
   */
  static async getExpoPushToken(): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        console.log('📱 Notifications désactivées: pas un appareil physique');
        return null;
      }

      const projectId = Constants.expoConfig?.extra?.eas?.projectId ||
                       Constants.expoConfig?.projectId ||
                       'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

      console.log('📲 Tentative d\'obtention du token Expo Push...');

      const token = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        });
      }

      console.log('✅ Token Expo Push obtenu avec succès');
      return token.data;
    } catch (error: any) {
      // Ignorer silencieusement les erreurs Firebase/FCM pour Expo Go
      if (error?.message?.includes('FirebaseApp') || error?.message?.includes('FCM')) {
        console.log('⚠️  FCM non configuré (normal sur Expo Go). Notifications push désactivées temporairement.');
        return null;
      }
      console.error('❌ Error lors de l\'obtention du token:', error?.message || error);
      return null;
    }
  }

  /**
   * Récupère les paramètres de notifications
   */
  static async getSettings(): Promise<NotificationSettings> {
    try {
      const settings = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      return settings ? JSON.parse(settings) : DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Error lors de la récupération des paramètres:', error);
      return DEFAULT_SETTINGS;
    }
  }

  /**
   * Sauvegarde les paramètres de notifications
   */
  static async saveSettings(settings: NotificationSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error lors de la sauvegarde des paramètres:', error);
      throw error;
    }
  }

  /**
   * Active/désactive un type de notification
   */
  static async toggleNotificationType(
    type: keyof NotificationSettings,
    enabled: boolean
  ): Promise<void> {
    const settings = await this.getSettings();
    settings[type] = enabled;
    await this.saveSettings(settings);
  }

  /**
   * Envoie une notification locale
   */
  static async scheduleLocalNotification(
    title: string,
    body: string,
    data?: any,
    trigger?: Notifications.NotificationTriggerInput
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: trigger || null, // null = envoyer immédiatement
    });
  }

  /**
   * Annule une notification planifiée
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  /**
   * Annule toutes les notifications planifiées
   */
  static async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Obtient toutes les notifications planifiées
   */
  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  /**
   * Badge de l'application (nombre de notifications non lues)
   */
  static async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Efface le badge
   */
  static async clearBadge(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  }

  /**
   * Écoute les notifications reçues
   */
  static addNotificationReceivedListener(
    listener: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(listener);
  }

  /**
   * Écoute les interactions avec les notifications
   */
  static addNotificationResponseReceivedListener(
    listener: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }
}
