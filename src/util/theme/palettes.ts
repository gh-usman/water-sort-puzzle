/**
 * Colour palettes for every app theme.
 * Each theme has the same keys, so screens never care which one is active.
 */

export type ThemeName =
  | 'galaxy'
  | 'light'
  | 'dark'
  | 'ocean'
  | 'sunset'
  | 'forest';

export type ThemeColors = {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;

  background: string;
  backgroundGradient: [string, string];
  surface: string;
  surfaceElevated: string;
  border: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;

  success: string;
  warning: string;
  error: string;
  star: string;
  coin: string;

  // Glass tubes
  tubeGlass: string;
  tubeBorder: string;
  tubeHighlight: string;
  tubeSelected: string;

  overlay: string;
  shadow: string;
};

const shared = {
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  star: '#FFC93C',
  coin: '#FFB020',
  textOnPrimary: '#FFFFFF',
};

export const palettes: Record<ThemeName, ThemeColors> = {
  galaxy: {
    ...shared,
    primary: '#A03CFF',
    primaryDark: '#7A1FE0',
    primarySoft: '#4A2B94',
    secondary: '#00C8D7',
    secondarySoft: '#12486E',
    background: '#1B0B42',
    backgroundGradient: ['#45107A', '#0B1246'],
    surface: '#2D1B66',
    surfaceElevated: '#4A2F9E',
    border: '#5A41A8',
    textPrimary: '#FFFFFF',
    textSecondary: '#DACFFF',
    textMuted: '#A597DC',
    tubeGlass: 'rgba(190, 205, 255, 0.10)',
    tubeBorder: 'rgba(182, 210, 255, 0.85)',
    tubeHighlight: 'rgba(255, 255, 255, 0.75)',
    tubeSelected: '#FFE14D',
    overlay: 'rgba(8, 2, 30, 0.72)',
    shadow: '#05010F',
  },
  light: {
    ...shared,
    primary: '#6C63FF',
    primaryDark: '#5149E0',
    primarySoft: '#E9E7FF',
    secondary: '#00C9A7',
    secondarySoft: '#D6F7F0',
    background: '#F5F6FF',
    backgroundGradient: ['#F5F6FF', '#E8E9FF'],
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E3E5F5',
    textPrimary: '#25253A',
    textSecondary: '#5E607A',
    textMuted: '#9A9CB5',
    tubeGlass: 'rgba(108, 99, 255, 0.06)',
    tubeBorder: 'rgba(37, 37, 58, 0.18)',
    tubeHighlight: 'rgba(255, 255, 255, 0.75)',
    tubeSelected: '#6C63FF',
    overlay: 'rgba(20, 20, 40, 0.45)',
    shadow: '#3B3680',
  },
  dark: {
    ...shared,
    primary: '#8B84FF',
    primaryDark: '#6C63FF',
    primarySoft: '#2C2A55',
    secondary: '#1DE9C4',
    secondarySoft: '#123C38',
    background: '#14141F',
    backgroundGradient: ['#14141F', '#1E1D33'],
    surface: '#1F1F30',
    surfaceElevated: '#2A2A40',
    border: '#33334A',
    textPrimary: '#F2F2FA',
    textSecondary: '#B4B5CC',
    textMuted: '#74758F',
    tubeGlass: 'rgba(255, 255, 255, 0.05)',
    tubeBorder: 'rgba(255, 255, 255, 0.22)',
    tubeHighlight: 'rgba(255, 255, 255, 0.25)',
    tubeSelected: '#8B84FF',
    overlay: 'rgba(0, 0, 0, 0.6)',
    shadow: '#000000',
  },
  ocean: {
    ...shared,
    primary: '#0EA5E9',
    primaryDark: '#0284C7',
    primarySoft: '#DDF3FD',
    secondary: '#14B8A6',
    secondarySoft: '#D5F5F1',
    background: '#EEF8FD',
    backgroundGradient: ['#E6F6FE', '#CDEBFA'],
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#D2E8F3',
    textPrimary: '#0F2A3D',
    textSecondary: '#46657A',
    textMuted: '#8AA4B5',
    tubeGlass: 'rgba(14, 165, 233, 0.07)',
    tubeBorder: 'rgba(15, 42, 61, 0.18)',
    tubeHighlight: 'rgba(255, 255, 255, 0.8)',
    tubeSelected: '#0EA5E9',
    overlay: 'rgba(8, 30, 45, 0.45)',
    shadow: '#0B4A6F',
  },
  sunset: {
    ...shared,
    primary: '#FF6B6B',
    primaryDark: '#E84D5B',
    primarySoft: '#FFE5E2',
    secondary: '#FFA94D',
    secondarySoft: '#FFEFD9',
    background: '#FFF5EE',
    backgroundGradient: ['#FFF3EA', '#FFE0D6'],
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#F7DDD2',
    textPrimary: '#3A2230',
    textSecondary: '#7A5563',
    textMuted: '#B6959F',
    tubeGlass: 'rgba(255, 107, 107, 0.06)',
    tubeBorder: 'rgba(58, 34, 48, 0.18)',
    tubeHighlight: 'rgba(255, 255, 255, 0.8)',
    tubeSelected: '#FF6B6B',
    overlay: 'rgba(45, 20, 30, 0.45)',
    shadow: '#7A3340',
  },
  forest: {
    ...shared,
    primary: '#2F9E6E',
    primaryDark: '#237F57',
    primarySoft: '#DDF2E7',
    secondary: '#A3C93A',
    secondarySoft: '#EEF6D6',
    background: '#F2F8F3',
    backgroundGradient: ['#F0F8F2', '#DCEEDF'],
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#D6E8DA',
    textPrimary: '#1C3326',
    textSecondary: '#4D6B58',
    textMuted: '#8EA898',
    tubeGlass: 'rgba(47, 158, 110, 0.06)',
    tubeBorder: 'rgba(28, 51, 38, 0.18)',
    tubeHighlight: 'rgba(255, 255, 255, 0.8)',
    tubeSelected: '#2F9E6E',
    overlay: 'rgba(15, 35, 22, 0.45)',
    shadow: '#1F5138',
  },
};

/**
 * Liquid colours used inside the bottles. Same across all themes so a level
 * always looks the same. A level with n colours uses the first n, so the
 * easiest ones to tell apart come first.
 */
export const liquidColors = [
  '#F5132F', // red
  '#1259FF', // blue
  '#FFD60A', // yellow
  '#16A81E', // green
  '#A033FF', // purple
  '#FF7A00', // orange
  '#FF4FC8', // pink
  '#3CCBFF', // sky
  '#8A4A1F', // brown
  '#00C2A0', // teal
  '#B4F000', // lime
  '#3A1C9E', // indigo
  '#EEF2FF', // white
  '#FFAE8F', // peach
] as const;

export type LiquidColor = (typeof liquidColors)[number];
