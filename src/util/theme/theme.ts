import { palettes, ThemeColors, ThemeName } from './palettes';
import {
  motion,
  radius,
  shadow,
  spacing,
  tubeSize,
  typography,
} from './tokens';

export type AppTheme = {
  name: ThemeName;
  isDark: boolean;
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  motion: typeof motion;
  tubeSize: typeof tubeSize;
  shadow: (level?: 1 | 2 | 3) => ReturnType<typeof shadow>;
};

export const themeLabels: Record<ThemeName, string> = {
  galaxy: 'Galaxy',
  light: 'Light',
  dark: 'Dark',
  ocean: 'Ocean',
  sunset: 'Sunset',
  forest: 'Forest',
};

export const themeNames = Object.keys(palettes) as ThemeName[];

export const buildTheme = (name: ThemeName): AppTheme => {
  const colors = palettes[name];
  return {
    name,
    isDark: name === 'dark' || name === 'galaxy',
    colors,
    typography,
    spacing,
    radius,
    motion,
    tubeSize,
    shadow: (level = 1) => shadow(colors.shadow, level),
  };
};

export const DEFAULT_THEME: ThemeName = 'galaxy';
