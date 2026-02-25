// ── Design Tokens — Supports Dark & Light Mode ─────────────────

export const darkColors = {
  // Surfaces
  bg:          '#080808',
  surface:     '#111111',
  surfaceAlt:  '#1A1A1A',
  surfaceHover:'#222222',
  border:      '#2A2A2A',
  borderHover: '#3A3A3A',

  // Text
  textPrimary:   '#F5F5F5',
  textSecondary: '#A0A0A0',
  textMuted:     '#606060',
  textFaint:     '#383838',

  // Accents
  accent:       '#FFFFFF',
  accentDim:    '#D0D0D0',
  accentFaint:  '#404040',

  // Semantic Colors
  green:   '#4ADE80',
  blue:    '#60A5FA',
  yellow:  '#FBBF24',
  red:     '#F87171',
  purple:  '#A78BFA',
  pink:    '#F472B6',
  cyan:    '#22D3EE',
  orange:  '#FB923C',

  // Platform Colors
  instagram: '#E1306C',
  twitter:   '#1DA1F2',
  facebook:  '#1877F2',
  linkedin:  '#0A66C2',
  tiktok:    '#69C9D0',
  pinterest: '#E60023',

  // Shadows
  shadowSm: '0 1px 4px rgba(0,0,0,0.6)',
  shadowMd: '0 2px 12px rgba(0,0,0,0.7)',
  shadowLg: '0 4px 24px rgba(0,0,0,0.8)',
};

export const lightColors = {
  // Surfaces
  bg:          '#F0F2F5',
  surface:     '#FFFFFF',
  surfaceAlt:  '#F5F7FA',
  surfaceHover:'#EEF0F3',
  border:      '#DDE1E7',
  borderHover: '#C2C8D0',

  // Text
  textPrimary:   '#0D0D0D',
  textSecondary: '#4A5568',
  textMuted:     '#8896A5',
  textFaint:     '#C5CDD8',

  // Accents
  accent:       '#0D0D0D',
  accentDim:    '#2D2D2D',
  accentFaint:  '#D5D9DE',

  // Semantic Colors (slightly deeper for light bg)
  green:   '#16A34A',
  blue:    '#2563EB',
  yellow:  '#D97706',
  red:     '#DC2626',
  purple:  '#7C3AED',
  pink:    '#DB2777',
  cyan:    '#0891B2',
  orange:  '#EA580C',

  // Platform Colors
  instagram: '#E1306C',
  twitter:   '#1DA1F2',
  facebook:  '#1877F2',
  linkedin:  '#0A66C2',
  tiktok:    '#000000',
  pinterest: '#E60023',

  // Shadows
  shadowSm: '0 1px 4px rgba(0,0,0,0.08)',
  shadowMd: '0 2px 12px rgba(0,0,0,0.10)',
  shadowLg: '0 4px 24px rgba(0,0,0,0.12)',
};

// Runtime colors — will be swapped by ThemeContext
export let colors = { ...darkColors };

export function setThemeColors(isDark) {
  const src = isDark ? darkColors : lightColors;
  Object.assign(colors, src);
}

export const gradients = {
  subtle:     'linear-gradient(135deg, #1A1A1A, #111111)',
  surface:    'linear-gradient(135deg, #222222, #1A1A1A)',
  accentBtn:  'linear-gradient(135deg, #FFFFFF, #D8D8D8)',
  dark:       'linear-gradient(135deg, #080808, #111111)',
  green:      'linear-gradient(135deg, #4ADE8022, #4ADE8008)',
  blue:       'linear-gradient(135deg, #60A5FA22, #60A5FA08)',
  purple:     'linear-gradient(135deg, #A78BFA22, #A78BFA08)',
  yellow:     'linear-gradient(135deg, #FBBF2422, #FBBF2408)',
  pink:       'linear-gradient(135deg, #F472B622, #F472B608)',
  cyan:       'linear-gradient(135deg, #22D3EE22, #22D3EE08)',
};

export const shadows = {
  sm:     '0 1px 4px rgba(0,0,0,0.6)',
  md:     '0 2px 12px rgba(0,0,0,0.7)',
  lg:     '0 4px 24px rgba(0,0,0,0.8)',
  white:  '0 0 0 1px rgba(255,255,255,0.1)',
  green:  '0 0 16px rgba(74,222,128,0.15)',
  blue:   '0 0 16px rgba(96,165,250,0.15)',
  purple: '0 0 16px rgba(167,139,250,0.15)',
};

export const radius = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   18,
  full: 9999,
};
