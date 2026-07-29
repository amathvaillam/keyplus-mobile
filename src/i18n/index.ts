import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';
import en from './locales/en.json';
import fr from './locales/fr.json';

const LANGUAGE_KEY = '@app_language';

// Type pour les clés de traduction
type TranslationKeys = typeof en;
type DeepKeys<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? `${K}.${DeepKeys<T[K]>}`
          : K
        : never;
    }[keyof T]
  : never;

type TranslationKey = DeepKeys<TranslationKeys>;

// Translations object
const translations: { [key: string]: typeof en } = {
  en,
  fr,
};

// Current language state
let currentLanguage: string = 'fr';

/**
 * Get device language without expo-localization
 */
function getDeviceLanguage(): string {
  try {
    if (Platform.OS === 'web') {
      const lang = typeof navigator !== 'undefined' ? navigator.language : 'en';
      return lang.split('-')[0].toLowerCase();
    }

    const locale =
      Platform.OS === 'ios'
        ? NativeModules.SettingsManager?.settings?.AppleLocale ||
          NativeModules.SettingsManager?.settings?.AppleLanguages?.[0]
        : NativeModules.I18nManager?.localeIdentifier;

    if (locale) {
      const languageCode = locale.split('_')[0].split('-')[0].toLowerCase();
      return languageCode;
    }
  } catch (error) {
    console.warn('Error getting device language:', error);
  }
  return 'en';
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, key) => current?.[key], obj) || path;
}

/**
 * Initialize i18n with device language
 */
export const initI18n = async () => {
  try {
    // Try to load saved language
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLanguage && translations[savedLanguage]) {
      currentLanguage = savedLanguage;
      return;
    }

    // Fall back to device language
    const deviceLanguage = getDeviceLanguage();
    currentLanguage = translations[deviceLanguage] ? deviceLanguage : 'en';
  } catch (error) {
    console.error('Error initializing i18n:', error);
    currentLanguage = 'en';
  }
};

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
  return currentLanguage;
};

/**
 * Get available languages
 */
export const getAvailableLanguages = () => [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

/**
 * Change app language
 */
export const changeLanguage = async (languageCode: string) => {
  if (!translations[languageCode]) {
    console.warn(`Language ${languageCode} not available`);
    return;
  }

  currentLanguage = languageCode;
  await AsyncStorage.setItem(LANGUAGE_KEY, languageCode);
};

/**
 * Load saved language from storage
 */
export const loadSavedLanguage = async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLanguage && translations[savedLanguage]) {
      currentLanguage = savedLanguage;
    }
  } catch (error) {
    console.error('Error loading saved language:', error);
  }
};

/**
 * Translation function
 */
export const t = (key: string, options?: { [key: string]: any }): string => {
  const translation = getNestedValue(translations[currentLanguage], key);

  // Simple variable interpolation
  if (options && typeof translation === 'string') {
    return Object.keys(options).reduce((result, optionKey) => {
      return result.replace(new RegExp(`{{${optionKey}}}`, 'g'), options[optionKey]);
    }, translation);
  }

  return translation;
};

// Initialize on import
initI18n();
