/**
 * Theme Colors - Aligned with Web App
 * Using GREEN as primary color (matching web app's #008C36)
 */

export const colors = {
  // Primary (Green) - From web app #008C36
  primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#16a34a', // Main primary - darker green
    600: '#15803d',
    700: '#14532d',
    800: '#166534',
    900: '#14532d',
    950: '#052e16',
  },

  // Secondary (Accent Gold) - From web app #F0B000
  secondary: {
    50: '#fefce8',
    100: '#fef9c3',
    200: '#fef08a',
    300: '#fde047',
    400: '#facc15',
    500: '#f0b000', // Main secondary - gold/yellow
    600: '#ca8a04',
    700: '#a16207',
    800: '#854d0e',
    900: '#713f12',
    950: '#422006',
  },

  // Semantic Colors
  semantic: {
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#16a34a', // Updated to green
  },

  // Aliases for backward compatibility
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#16a34a', // Updated to green

  // Neutral Colors
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },

  // Alias for gray
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },

  // Background & Surface
  background: {
    default: '#ffffff',
    card: '#ffffff',
    surface: '#f9fafb',
    surfaceVariant: '#f3f4f6',
  },

  // Text
  text: {
    primary: '#111827',
    secondary: '#6b7280',
    disabled: '#9ca3af',
    inverse: '#ffffff',
  },

  // Borders
  border: {
    light: '#e5e7eb',
    DEFAULT: '#d1d5db',
    dark: '#9ca3af',
  },

  // Status Colors (Parking)
  parking: {
    available: '#22c55e',
    occupied: '#ef4444',
    reserved: '#f59e0b',
    maintenance: '#6b7280',
    visitor: '#16a34a', // Updated to green
  },

  // Transparent
  transparent: 'transparent',
  white: '#ffffff',
  black: '#000000',
};

export type ColorPalette = typeof colors;
