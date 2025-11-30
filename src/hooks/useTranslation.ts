import { useState, useEffect } from 'react';
import { t as translateFn, getCurrentLanguage, changeLanguage as changeAppLanguage, getAvailableLanguages } from '@/i18n';

/**
 * Custom hook for translations
 * Provides translation function and language management
 */
export const useTranslation = () => {
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const [, forceUpdate] = useState({});

  /**
   * Translation function
   * @param key - Translation key (e.g., 'auth.signIn')
   * @param options - Optional interpolation variables
   */
  const t = (key: string, options?: { [key: string]: any }): string => {
    return translateFn(key, options);
  };

  /**
   * Change the app language
   * @param languageCode - Language code ('en' or 'fr')
   */
  const changeLanguage = async (languageCode: string) => {
    await changeAppLanguage(languageCode);
    setCurrentLanguage(languageCode);
    // Force re-render of all components using this hook
    forceUpdate({});
  };

  /**
   * Get available languages
   */
  const availableLanguages = getAvailableLanguages();

  // Update current language when it changes externally
  useEffect(() => {
    const interval = setInterval(() => {
      const lang = getCurrentLanguage();
      if (lang !== currentLanguage) {
        setCurrentLanguage(lang);
        forceUpdate({});
      }
    }, 100);

    return () => clearInterval(interval);
  }, [currentLanguage]);

  return {
    t,
    currentLanguage,
    changeLanguage,
    availableLanguages,
  };
};
