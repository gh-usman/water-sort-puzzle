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
