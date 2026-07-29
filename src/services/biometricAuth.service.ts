import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { t } from '../i18n';

const BIOMETRIC_ENABLED_KEY = '@biometric_enabled';
const BIOMETRIC_TOKEN_KEY = 'biometric_token';

// Web fallback for SecureStore
const SecureStoreWeb = {
  async setItemAsync(key: string, value: string): Promise<void> {
    localStorage.setItem(key, value);
  },
  async getItemAsync(key: string): Promise<string | null> {
    return localStorage.getItem(key);
  },
  async deleteItemAsync(key: string): Promise<void> {
    localStorage.removeItem(key);
  },
};

let SecureStore: typeof SecureStoreWeb;
let LocalAuthentication: any = null;

if (Platform.OS === 'web') {
  SecureStore = SecureStoreWeb;
} else {
  SecureStore = require('expo-secure-store');
  LocalAuthentication = require('expo-local-authentication');
}

export class BiometricAuthService {
  /**
   * Vérifie si l'appareil supporte la biométrie
   */
  static async isAvailable(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        return false;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return isEnrolled;
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return false;
    }
  }

  /**
   * Récupère le type de biométrie supporté
   */
  static async getSupportedTypes(): Promise<{
    types: any[];
    description: string;
  }> {
    if (Platform.OS === 'web') {
      return { types: [], description: 'Biométrie' };
    }
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

      let description = 'Biométrie';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        description = 'Face ID';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        description = 'Touch ID / Empreinte digitale';
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        description = 'Reconnaissance de l\'iris';
      }

      return { types, description };
    } catch (error) {
      console.error('Error getting supported biometric types:', error);
      return { types: [], description: 'Biométrie' };
    }
  }

  /**
   * Authentifie l'utilisateur avec la biométrie
   */
  static async authenticate(promptMessage?: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    if (Platform.OS === 'web') {
      return {
        success: false,
        error: 'La biométrie n\'est pas disponible sur le web',
      };
    }
    try {
      const isAvailable = await this.isAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'La biométrie n\'est pas disponible sur cet appareil',
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: promptMessage || 'Authentification biométrique',
        fallbackLabel: 'Utiliser le mot de passe',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      if (result.success) {
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error === 'user_cancel'
            ? 'Authentification annulée'
            : 'Échec de l\'authentification',
        };
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error);
      return {
        success: false,
        error: error.message || t('auth.biometricError'),
      };
    }
  }

  /**
   * Vérifie si la biométrie est activée par l'utilisateur
   */
  static async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      return enabled === 'true';
    } catch (error) {
      console.error('Error checking biometric enabled status:', error);
      return false;
    }
  }

  /**
   * Active ou désactive la biométrie
   */
  static async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, enabled.toString());
    } catch (error) {
      console.error('Error setting biometric enabled status:', error);
      throw error;
    }
  }

  /**
   * Réinitialise les paramètres biométriques
   */
  static async resetBiometric(): Promise<void> {
    try {
      await AsyncStorage.removeItem(BIOMETRIC_ENABLED_KEY);
    } catch (error) {
      console.error('Error resetting biometric:', error);
    }
  }

  /**
   * Récupère l'email sauvegardé pour l'authentification biométrique
   */
  static async getSavedEmail(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('@saved_email');
    } catch (error) {
      console.error('Error getting saved email:', error);
      return null;
    }
  }

  /**
   * Sauvegarde l'email pour l'authentification biométrique
   */
  static async saveEmail(email: string): Promise<void> {
    try {
      await AsyncStorage.setItem('@saved_email', email);
    } catch (error) {
      console.error('Error saving email:', error);
      throw error;
    }
  }

  /**
   * Supprime l'email sauvegardé
   */
  static async clearSavedEmail(): Promise<void> {
    try {
      await AsyncStorage.removeItem('@saved_email');
    } catch (error) {
      console.error('Error clearing saved email:', error);
    }
  }

  /**
   * Sauvegarde le token de manière sécurisée pour l'authentification biométrique
   */
  static async saveToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, token);
    } catch (error) {
      console.error('Error saving biometric token:', error);
      throw error;
    }
  }

  /**
   * Récupère le token sauvegardé
   */
  static async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting biometric token:', error);
      return null;
    }
  }

  /**
   * Supprime le token sauvegardé
   */
  static async clearToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing biometric token:', error);
    }
  }
}
