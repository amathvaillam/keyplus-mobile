import { Clipboard as RNClipboard } from 'react-native';

/**
 * Wrapper pour Clipboard API
 *
 * NOTE: Cette implémentation utilise le Clipboard de react-native (déprécié).
 * Pour production, remplacer par @react-native-clipboard/clipboard:
 *
 * ```
 * import Clipboard from '@react-native-clipboard/clipboard';
 * export const setString = Clipboard.setString;
 * export const getString = Clipboard.getString;
 * ```
 */

/**
 * Copier du texte dans le presse-papier
 */
export const setString = async (text: string): Promise<void> => {
  try {
    RNClipboard.setString(text);
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    throw error;
  }
};

/**
 * Récupérer le texte du presse-papier
 */
export const getString = async (): Promise<string> => {
  try {
    return await RNClipboard.getString();
  } catch (error) {
    console.error('Failed to read from clipboard:', error);
    throw error;
  }
};

// Export default pour compatibilité
export default {
  setString,
  getString,
};
