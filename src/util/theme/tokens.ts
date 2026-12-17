import { Platform } from 'react-native';

/**
 * Font families. iOS uses SF Pro Rounded ("ui-rounded"), a soft, game-like
 * system font, so no font files are needed. Android uses its bold system fonts.
 */
export const fonts = {
  display: Platform.select({
    ios: 'ui-rounded',
    android: 'sans-serif-black',
    default: 'System',
  }),
  regular: Platform.select({
    ios: 'ui-rounded',
    android: 'sans-serif',
    default: 'System',
  }),
  medium: Platform.select({
    ios: 'ui-rounded',
    android: 'sans-serif-medium',
    default: 'System',
  }),
  bold: Platform.select({
    ios: 'ui-rounded',
    android: 'sans-serif-black',
    default: 'System',
  }),
};

export const typography = {
  hero: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 50,
    fontWeight: '900',
    letterSpacing: 1,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  h3: {
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  bodyBold: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  button: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '900',
  },
  counter: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
} as const;

export type TypographyVariant = keyof typeof typography;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
  tube: 18,
} as const;

export const shadow = (color: string, level: 1 | 2 | 3 = 1) => {
  const map = {
    1: { height: 2, radius: 6, opacity: 0.1, elevation: 2 },
    2: { height: 6, radius: 14, opacity: 0.14, elevation: 6 },
    3: { height: 12, radius: 24, opacity: 0.2, elevation: 12 },
  }[level];
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: map.height },
    shadowRadius: map.radius,
    shadowOpacity: map.opacity,
    elevation: map.elevation,
  };
};

export const motion = {
  fast: 150,
  normal: 250,
  slow: 400,
  pour: 450,
  spring: { damping: 15, stiffness: 180, mass: 1 },
  pressScale: 0.96,
} as const;

/** Tube geometry used by the game board (in dp). */
export const tubeSize = {
  width: 54,
  height: 190,
  segmentsPerTube: 4,
  liftOnSelect: 22,
} as const;
