// src/lib/design-tokens.ts
// Unified Design System Tokens for Bazaar Marketplace

export const colors = {
  // Primary brand colors
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#0066FF', // Main brand blue
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554',
  },
  // Accent colors
  accent: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#FF6600', // Main brand orange
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a340c',
    900: '#7c2d12',
  },
  // Semantic colors
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
  },
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    500: '#f59e0b',
    600: '#d97706',
  },
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    500: '#ef4444',
    600: '#dc2626',
  },
  // Neutral colors
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0a0a0a',
  },
  // Slate (used extensively in current codebase)
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
};

export const spacing = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px,
};

export const borderRadius = {
  none: '0',
  sm: '0.25rem',   // 4px
  md: '0.375rem',  // 6px
  lg: '0.5rem',    // 8px
  xl: '0.75rem',   // 12px
  '2xl': '1rem',   // 16px
  '3xl': '1.5rem', // 24px
  full: '9999px',
};

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  // Brand shadows
  'primary-sm': '0 1px 2px 0 rgb(0 102 255 / 0.1)',
  'primary-md': '0 4px 6px -1px rgb(0 102 255 / 0.15), 0 2px 4px -2px rgb(0 102 255 / 0.1)',
  'primary-lg': '0 10px 15px -3px rgb(0 102 255 / 0.2), 0 4px 6px -4px rgb(0 102 255 / 0.1)',
  'accent-sm': '0 1px 2px 0 rgb(255 102 0 / 0.1)',
  'accent-md': '0 4px 6px -1px rgb(255 102 0 / 0.15), 0 2px 4px -2px rgb(255 102 0 / 0.1)',
};

export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    arabic: ['Noto Sans Arabic', 'Noto Sans Pashto', 'Droid Arabic Fonts', 'sans-serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
    sm: ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
    base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
    lg: ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
    xl: ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
    '2xl': ['1.5rem', { lineHeight: '2rem' }],    // 24px
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }], // 36px
    '5xl': ['3rem', { lineHeight: '1' }],         // 48px
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },
  lineHeight: {
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  },
};

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const transitions = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
  slower: '500ms ease',
  spring: '300ms cubic-bezier(0.22, 1, 0.36, 1)',
};

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  toast: 1700,
};

// Component-specific tokens
export const button = {
  height: {
    sm: '2rem',      // 32px
    md: '2.5rem',    // 40px
    lg: '3rem',      // 48px
    xl: '3.5rem',    // 56px
  },
  padding: {
    sm: '0.5rem 1rem',
    md: '0.625rem 1.5rem',
    lg: '0.75rem 2rem',
    xl: '1rem 2.5rem',
  },
  borderRadius: borderRadius.xl,
  fontWeight: typography.fontWeight.semibold,
  transition: transitions.normal,
};

export const input = {
  height: {
    sm: '2rem',      // 32px
    md: '2.5rem',    // 40px
    lg: '3rem',      // 48px
  },
  padding: {
    sm: '0.5rem 0.75rem',
    md: '0.625rem 1rem',
    lg: '0.75rem 1.25rem',
  },
  borderRadius: borderRadius.xl,
  borderWidth: '1px',
  transition: transitions.fast,
};

export const card = {
  borderRadius: borderRadius['2xl'],
  borderWidth: '1px',
  padding: spacing[6],
  shadow: shadows.md,
  hoverShadow: shadows.lg,
};

export const modal = {
  borderRadius: borderRadius['3xl'],
  padding: spacing[6],
  shadow: shadows.xl,
  backdropBlur: 'blur(8px)',
  backdropBg: 'rgba(0, 0, 0, 0.5)',
};

// RTL-aware logical properties helpers
export const logical = {
  marginStart: (value: string) => ({ marginInlineStart: value }),
  marginEnd: (value: string) => ({ marginInlineEnd: value }),
  paddingStart: (value: string) => ({ paddingInlineStart: value }),
  paddingEnd: (value: string) => ({ paddingInlineEnd: value }),
  borderStart: (value: string) => ({ borderInlineStart: value }),
  borderEnd: (value: string) => ({ borderInlineEnd: value }),
  textAlign: (isRTL: boolean) => isRTL ? 'right' : 'left',
  flexDirection: (isRTL: boolean) => isRTL ? 'row-reverse' : 'row',
};

const designTokens = {
  colors,
  spacing,
  borderRadius,
  shadows,
  typography,
  breakpoints,
  transitions,
  zIndex,
  button,
  input,
  card,
  modal,
  logical,
};

export default designTokens;