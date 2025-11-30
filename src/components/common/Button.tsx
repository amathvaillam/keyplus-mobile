import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '@/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.button,
      ...styles[`button_${size}`],
      ...(fullWidth && { width: '100%' }),
    };

    if (disabled || loading) {
      return { ...baseStyle, ...styles.button_disabled };
    }

    switch (variant) {
      case 'primary':
        return { ...baseStyle, backgroundColor: colors.primary[500] };
      case 'secondary':
        return { ...baseStyle, backgroundColor: colors.secondary[500] };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colors.primary[500],
        };
      case 'ghost':
        return { ...baseStyle, backgroundColor: 'transparent' };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      ...styles.text,
      ...styles[`text_${size}`],
    };

    if (disabled || loading) {
      return { ...baseStyle, color: colors.neutral[400] };
    }

    switch (variant) {
      case 'primary':
      case 'secondary':
        return { ...baseStyle, color: colors.text.inverse };
      case 'outline':
      case 'ghost':
        return { ...baseStyle, color: colors.primary[500] };
      default:
        return baseStyle;
    }
  };

  // Render with gradient for primary and secondary
  if ((variant === 'primary' || variant === 'secondary') && !disabled && !loading) {
    const gradientColors = variant === 'primary'
      ? [colors.primary[500], colors.primary[600]]
      : [colors.secondary[500], colors.secondary[600]];

    return (
      <TouchableOpacity
        style={[styles.button, styles[`button_${size}`], fullWidth && { width: '100%' }, style]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={gradientColors}
          style={styles.gradientContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Regular button for outline, ghost, disabled
  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'secondary' ? colors.text.inverse : colors.primary[500]}
          size="small"
        />
      ) : (
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: colors.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  gradientContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  button_sm: {
    minHeight: 40,
  },
  button_md: {
    minHeight: 52,
  },
  button_lg: {
    minHeight: 56,
  },
  button_disabled: {
    backgroundColor: colors.neutral[200],
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  text: {
    fontSize: typography.fontSize.base,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  text_sm: {
    fontSize: typography.fontSize.sm,
  },
  text_md: {
    fontSize: typography.fontSize.base,
  },
  text_lg: {
    fontSize: typography.fontSize.lg,
  },
});
