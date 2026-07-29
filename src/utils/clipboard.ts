import { Platform } from 'react-native';

/**
 * Copier du texte dans le presse-papier
 * Utilise navigator.clipboard sur web, Clipboard de react-native sur natif
 */
export const setString = async (text: string): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } else {
      const { Clipboard: RNClipboard } = require('react-native');
      RNClipboard.setString(text);
    }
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
    if (Platform.OS === 'web') {
      if (navigator.clipboard && navigator.clipboard.readText) {
        return await navigator.clipboard.readText();
      }
      return '';
    } else {
      const { Clipboard: RNClipboard } = require('react-native');
      return await RNClipboard.getString();
    }
  } catch (error) {
    console.error('Failed to read from clipboard:', error);
    throw error;
  }
};

export default {
  setString,
  getString,
};
