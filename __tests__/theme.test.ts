import { buildTheme, palettes, themeNames } from '../src/util/theme';

describe('theme', () => {
  it('every theme has the same colour keys as light', () => {
    const keys = Object.keys(palettes.light).sort();
    themeNames.forEach(name => {
      expect(Object.keys(palettes[name]).sort()).toEqual(keys);
    });
  });

  it('builds a theme object', () => {
    expect(buildTheme('dark').isDark).toBe(true);
    expect(buildTheme('light').colors.primary).toBe('#6C63FF');
  });
});

import { shade, withAlpha } from '../src/util/helper';

describe('colour helpers', () => {
  it('darkens and lightens', () => {
    expect(shade('#808080', -0.5)).toBe('#404040');
    expect(shade('#000000', 1)).toBe('#ffffff');
    expect(withAlpha('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
  });
});
