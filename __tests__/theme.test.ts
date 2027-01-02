import { buildTheme, DEFAULT_THEME, liquidColors, palettes, themeNames } from '../src/util/theme';

describe('theme', () => {
  it('every theme has the same colour keys as light', () => {
    const keys = Object.keys(palettes.light).sort();
    themeNames.forEach(name => {
      expect(Object.keys(palettes[name]).sort()).toEqual(keys);
    });
  });

  it('builds a theme object', () => {
    expect(buildTheme('dark').isDark).toBe(true);
    expect(buildTheme(DEFAULT_THEME).isDark).toBe(true);
    expect(buildTheme('light').colors.primary).toBe('#6C63FF');
  });
});

import { MAX_COLORS } from '../src/game';
import { shade, withAlpha } from '../src/util/helper';

it('has a different liquid for every colour the generator can use', () => {
  expect(new Set(liquidColors).size).toBe(liquidColors.length);
  expect(liquidColors.length).toBeGreaterThanOrEqual(MAX_COLORS);
});

describe('colour helpers', () => {
  it('darkens and lightens', () => {
    expect(shade('#808080', -0.5)).toBe('#404040');
    expect(shade('#000000', 1)).toBe('#ffffff');
    expect(withAlpha('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
  });
});
