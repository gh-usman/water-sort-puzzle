import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_THEME, ThemeName } from '../util/theme';
import { storageKeys, zustandStorage } from '../util/storage';

type SettingsState = {
  themeName: ThemeName;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  setTheme: (name: ThemeName) => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      themeName: DEFAULT_THEME,
      soundEnabled: true,
      hapticsEnabled: true,
      setTheme: themeName => set({ themeName }),
      toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),
      toggleHaptics: () => set(s => ({ hapticsEnabled: !s.hapticsEnabled })),
    }),
    {
      name: storageKeys.settings,
      storage: zustandStorage,
      version: 1,
      // Version 0 had Light as the default, so move those players to Galaxy.
      migrate: saved => {
        const settings = saved as SettingsState;
        return settings.themeName === 'light'
          ? { ...settings, themeName: DEFAULT_THEME }
          : settings;
      },
    },
  ),
);
