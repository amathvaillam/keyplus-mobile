import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import { colors, typography, borderRadius } from '@/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  variant?: 'default' | 'outlined';
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  disabled = false,
  variant = 'default',
  style,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const getInputContainerStyle = () => {
    const baseStyle = [styles.inputContainer];

    if (variant === 'outlined') {
      baseStyle.push(styles.inputContainer_outlined);
      if (isFocused) {
        baseStyle.push(styles.inputContainer_focused);
      }
      if (error) {
        baseStyle.push(styles.inputContainer_error);
      }
    } else {
      baseStyle.push(styles.inputContainer_default);
      if (error) {
        baseStyle.push(styles.inputContainer_default_error);
      }
    }

    if (disabled) {
      baseStyle.push(styles.inputContainer_disabled);
    }

    return baseStyle;
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, error && styles.label_error]}>
          {label}
        </Text>
      )}

      <View style={getInputContainerStyle()}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          {...textInputProps}
          style={[
            styles.input,
            leftIcon && styles.input_withLeftIcon,
            rightIcon && styles.input_withRightIcon,
            style,
          ]}
          placeholderTextColor={colors.neutral[400]}
          editable={!disabled}
          onFocus={(e) => {
            setIsFocused(true);
            textInputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            textInputProps.onBlur?.(e);
          }}
        />

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {!error && helperText && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: 6,
  },
  label_error: {
    color: colors.semantic.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  inputContainer_default: {
    backgroundColor: colors.neutral[50],
    borderBottomWidth: 2,
    borderBottomColor: colors.neutral[300],
  },
  inputContainer_default_error: {
    borderBottomColor: colors.semantic.error,
  },
  inputContainer_outlined: {
    backgroundColor: colors.background.card,
    borderWidth: 1.5,
    borderColor: colors.neutral[300],
  },
  inputContainer_focused: {
    borderColor: colors.primary[500],
  },
  inputContainer_error: {
    borderColor: colors.semantic.error,
  },
  inputContainer_disabled: {
    backgroundColor: colors.neutral[100],
    opacity: 0.6,
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  input_withLeftIcon: {
    paddingLeft: 8,
  },
  input_withRightIcon: {
    paddingRight: 8,
  },
  leftIcon: {
    paddingLeft: 12,
  },
  rightIcon: {
    paddingRight: 12,
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.semantic.error,
    marginTop: 4,
    marginLeft: 4,
  },
  helperText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[500],
    marginTop: 4,
    marginLeft: 4,
  },
});
