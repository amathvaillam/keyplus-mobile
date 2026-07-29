import React, { useState, useCallback, useRef, useImperativeHandle, forwardRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { USE_NATIVE_DRIVER } from '@/utils/animation';

// ─── Types ──────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastConfig {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface ConfirmConfig {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface ToastManagerRef {
  showToast: (config: ToastConfig) => void;
  showConfirm: (config: ConfirmConfig) => void;
}

// ─── Theme ──────────────────────────────────────────────────────────────────────

const TOAST_THEMES: Record<ToastType, { bg: string; border: string; icon: string; iconName: string }> = {
  success: { bg: '#F0FDF4', border: '#22C55E', icon: '#16A34A', iconName: 'checkmark-circle' },
  error:   { bg: '#FEF2F2', border: '#EF4444', icon: '#DC2626', iconName: 'close-circle' },
  warning: { bg: '#FFFBEB', border: '#F59E0B', icon: '#D97706', iconName: 'warning' },
  info:    { bg: '#EFF6FF', border: '#3B82F6', icon: '#2563EB', iconName: 'information-circle' },
};

// ─── Single Toast ───────────────────────────────────────────────────────────────

const Toast = ({ config, onDismiss }: { config: ToastConfig; onDismiss: () => void }) => {
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const theme = TOAST_THEMES[config.type];

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 60,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      dismiss();
    }, config.duration || 3500);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 250,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => onDismiss());
  };

  return (
    <Animated.View
      style={[
        toastStyles.container,
        {
          backgroundColor: theme.bg,
          borderLeftColor: theme.border,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <View style={toastStyles.iconContainer}>
        <Ionicons name={theme.iconName as any} size={22} color={theme.icon} />
      </View>
      <View style={toastStyles.textContainer}>
        <Text style={[toastStyles.title, { color: theme.icon }]} numberOfLines={1}>
          {config.title}
        </Text>
        {config.message ? (
          <Text style={toastStyles.message} numberOfLines={2}>
            {config.message}
          </Text>
        ) : null}
      </View>
      <TouchableOpacity onPress={dismiss} style={toastStyles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="close" size={18} color="#9CA3AF" />
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Confirm Dialog ─────────────────────────────────────────────────────────────

const ConfirmDialog = ({ config, onClose }: { config: ConfirmConfig; onClose: () => void }) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 70,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, []);

  const handleClose = (action?: () => void) => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose();
      action?.();
    });
  };

  return (
    <Modal transparent visible animationType="none" onRequestClose={() => handleClose(config.onCancel)}>
      <Animated.View style={[dialogStyles.overlay, { opacity: opacityAnim }]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={() => handleClose(config.onCancel)}
        />
        <Animated.View
          style={[
            dialogStyles.container,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          {/* Icon */}
          <View style={[dialogStyles.iconCircle, config.destructive && dialogStyles.iconCircleDestructive]}>
            <Ionicons
              name={config.destructive ? 'warning' : 'help-circle'}
              size={28}
              color={config.destructive ? '#DC2626' : '#2D6DAF'}
            />
          </View>

          {/* Content */}
          <Text style={dialogStyles.title}>{config.title}</Text>
          {config.message ? (
            <Text style={dialogStyles.message}>{config.message}</Text>
          ) : null}

          {/* Buttons */}
          <View style={dialogStyles.buttons}>
            <TouchableOpacity
              style={dialogStyles.cancelBtn}
              onPress={() => handleClose(config.onCancel)}
              activeOpacity={0.7}
            >
              <Text style={dialogStyles.cancelText}>{config.cancelText || 'Cancel'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[dialogStyles.confirmBtn, config.destructive && dialogStyles.confirmBtnDestructive]}
              onPress={() => handleClose(config.onConfirm)}
              activeOpacity={0.7}
            >
              <Text style={dialogStyles.confirmText}>{config.confirmText || 'Confirm'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ─── Toast Manager ──────────────────────────────────────────────────────────────

export const ToastManager = forwardRef<ToastManagerRef>((_, ref) => {
  const [toasts, setToasts] = useState<(ToastConfig & { id: number })[]>([]);
  const [confirm, setConfirm] = useState<ConfirmConfig | null>(null);
  const idRef = useRef(0);

  const showToast = useCallback((config: ToastConfig) => {
    const id = ++idRef.current;
    setToasts(prev => [...prev.slice(-2), { ...config, id }]); // max 3 visible
  }, []);

  const showConfirm = useCallback((config: ConfirmConfig) => {
    setConfirm(config);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useImperativeHandle(ref, () => ({ showToast, showConfirm }), [showToast, showConfirm]);

  return (
    <>
      {/* Toast stack */}
      <View style={toastStyles.wrapper} pointerEvents="box-none">
        {toasts.map((t, i) => (
          <View key={t.id} style={{ marginTop: i > 0 ? 8 : 0 }} pointerEvents="auto">
            <Toast config={t} onDismiss={() => removeToast(t.id)} />
          </View>
        ))}
      </View>

      {/* Confirm dialog */}
      {confirm && (
        <ConfirmDialog config={confirm} onClose={() => setConfirm(null)} />
      )}
    </>
  );
});

// ─── Global ref ─────────────────────────────────────────────────────────────────

let _toastManagerRef: ToastManagerRef | null = null;

export const setToastManagerRef = (ref: ToastManagerRef | null) => {
  _toastManagerRef = ref;
};

export const toast = {
  success: (title: string, message?: string, duration?: number) =>
    _toastManagerRef?.showToast({ type: 'success', title, message, duration }),
  error: (title: string, message?: string, duration?: number) =>
    _toastManagerRef?.showToast({ type: 'error', title, message, duration }),
  warning: (title: string, message?: string, duration?: number) =>
    _toastManagerRef?.showToast({ type: 'warning', title, message, duration }),
  info: (title: string, message?: string, duration?: number) =>
    _toastManagerRef?.showToast({ type: 'info', title, message, duration }),
};

export const confirm = (config: ConfirmConfig) =>
  _toastManagerRef?.showConfirm(config);

// ─── Styles ─────────────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const toastStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 16 : 50,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: Math.min(SCREEN_WIDTH - 32, 420),
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 18,
  },
  closeBtn: {
    marginLeft: 8,
    padding: 4,
  },
});

const dialogStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  iconCircleDestructive: {
    backgroundColor: '#FEF2F2',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#2D6DAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnDestructive: {
    backgroundColor: '#DC2626',
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
