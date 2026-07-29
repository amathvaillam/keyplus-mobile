/**
 * Theme Colors - Residence Plus Redesign
 * Primary: Dark Blue (#1B3A5C)
 * Accent: Orange (#E8792B)
 * Clean white design with blue accents
 */

export const colors = {
  // Primary (Dark Blue)
  primary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#1B3A5C', // Main primary - dark navy blue
    600: '#153050',
    700: '#102644',
    800: '#0C1D38',
    900: '#08142C',
    950: '#040A16',
  },

  // Secondary (Orange Accent)
  secondary: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#E8792B', // Main accent - warm orange
    600: '#D4691F',
    700: '#C2581A',
    800: '#9A3412',
    900: '#7C2D12',
    950: '#431407',
  },

  // Semantic Colors
  semantic: {
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },

  // Semantic color palettes (with shade variants for UI usage)
  success: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },
  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },

  // Neutral Colors
  neutral: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
    950: '#030712',
  },

  // Alias for gray
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
    950: '#030712',
  },

  // Background & Surface
  background: {
    default: '#FFFFFF',
    card: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceVariant: '#F1F5F9',
  },

  // Text
  text: {
    primary: '#1B3A5C',
    secondary: '#64748B',
    disabled: '#9CA3AF',
    inverse: '#FFFFFF',
    dark: '#111827',
  },

  // Borders
  border: {
    light: '#E2E8F0',
    DEFAULT: '#CBD5E1',
    dark: '#94A3B8',
  },

  // Status Colors (Parking)
  parking: {
    available: '#22C55E',
    occupied: '#EF4444',
    reserved: '#F59E0B',
    maintenance: '#6B7280',
    visitor: '#3B82F6',
  },

  // Visitor status
  visitor: {
    scheduled: '#3B82F6',
    arrived: '#22C55E',
    inside: '#E8792B',
    exited: '#6B7280',
    expired: '#EF4444',
  },

  // Request status
  request: {
    submitted: '#3B82F6',
    inProgress: '#E8792B',
    resolved: '#22C55E',
  },

  // Transparent
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
};

export type ColorPalette = typeof colors;
