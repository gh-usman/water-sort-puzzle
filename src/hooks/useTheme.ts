import { useMemo } from 'react';
import { useSettingsStore } from '../store';
import { buildTheme } from '../util/theme';

export const useTheme = () => {
  const themeName = useSettingsStore(s => s.themeName);
  return useMemo(() => buildTheme(themeName), [themeName]);
};
