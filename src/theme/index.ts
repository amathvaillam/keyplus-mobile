/**
 * Theme Export
 * Centralized theme system matching web application
 */

import { colors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius, shadows } from './spacing';

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
};

export type Theme = typeof theme;

// Re-export for convenience
export * from './colors';
export * from './typography';
export * from './spacing';
