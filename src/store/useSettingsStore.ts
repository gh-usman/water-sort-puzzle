import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_THEME, ThemeName } from '../util/theme';
import { storageKeys, zustandStorage } from '../util/storage';

type SettingsState = {
  themeName: ThemeName;
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  setTheme: (name: ThemeName) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleHaptics: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      themeName: DEFAULT_THEME,
      soundEnabled: true,
      musicEnabled: true,
      hapticsEnabled: true,
      setTheme: themeName => set({ themeName }),
      toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),
      toggleMusic: () => set(s => ({ musicEnabled: !s.musicEnabled })),
      toggleHaptics: () => set(s => ({ hapticsEnabled: !s.hapticsEnabled })),
    }),
    { name: storageKeys.settings, storage: zustandStorage },
  ),
);
