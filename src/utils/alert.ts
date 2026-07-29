import { Alert, Platform } from 'react-native';
import { toast, confirm } from '../components/common/ToastManager';

interface AlertButton {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertOptions {
  cancelable?: boolean;
}

/**
 * Detect toast type from title/message keywords
 */
function detectToastType(title: string): 'success' | 'error' | 'warning' | 'info' {
  const lower = title.toLowerCase();
  if (lower.includes('error') || lower.includes('erreur') || lower.includes('échec') || lower.includes('fail')) return 'error';
  if (lower.includes('success') || lower.includes('succès') || lower.includes('réussi') || lower.includes('saved') || lower.includes('sauvegard')) return 'success';
  if (lower.includes('warning') || lower.includes('attention') || lower.includes('expir')) return 'warning';
  return 'info';
}

/**
 * Cross-platform alert utility
 * - Native: uses Alert.alert()
 * - Web: uses modern toast notifications for simple alerts,
 *         and modal confirm dialogs for multi-button actions
 */
export function showAlert(
  title: string,
  message?: string,
  buttons?: AlertButton[],
  options?: AlertOptions
): void {
  // Native: use system Alert
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons, options);
    return;
  }

  // Web: simple notification (0 or 1 button) → Toast
  if (!buttons || buttons.length === 0 || buttons.length === 1) {
    const type = detectToastType(title);
    toast[type](title, message);
    if (buttons && buttons[0]?.onPress) {
      buttons[0].onPress();
    }
    return;
  }

  // Web: 2+ buttons → Confirm dialog
  const cancelBtn = buttons.find(b => b.style === 'cancel') || buttons[0];
  const actionBtn = buttons.find(b => b !== cancelBtn) || buttons[1];
  const isDestructive = actionBtn?.style === 'destructive';

  confirm({
    title,
    message,
    confirmText: actionBtn?.text || 'OK',
    cancelText: cancelBtn?.text || 'Cancel',
    destructive: isDestructive,
    onConfirm: actionBtn?.onPress,
    onCancel: cancelBtn?.onPress,
  });
}
