import { Image, Platform } from 'react-native';
import Sound from 'react-native-sound';
import { useSettingsStore } from '../store/useSettingsStore';

/** Sound files are made by scripts/generate-sounds.py. */
const files = {
  select: require('../assets/sounds/select.wav'),
  click: require('../assets/sounds/click.wav'),
  pour: require('../assets/sounds/pour.wav'),
  complete: require('../assets/sounds/complete.wav'),
  error: require('../assets/sounds/error.wav'),
  win: require('../assets/sounds/win.wav'),
};

export type SoundName = keyof typeof files;

const loaded: Partial<Record<SoundName, Sound>> = {};
let started = false;

/**
 * Turns a bundled asset into a name react-native-sound can open:
 * a URL in debug (Metro) and on iOS release, a raw resource name on Android release.
 */
const sourceOf = (asset: number): string => {
  return Image.resolveAssetSource(asset)?.uri ?? '';
};

const load = (name: SoundName) =>
  new Promise<Sound | null>(resolve => {
    // The empty basePath matters: when the callback is passed as the 2nd
    // argument, react-native-sound glues it onto the file name, which breaks
    // every file that is not an http URL (Android and iOS release builds).
    const sound = new Sound(sourceOf(files[name]), '', error => {
      resolve(error ? null : sound);
    });
  });

export const soundService = {
  /** Call once at app start. Safe to call again. */
  async init() {
    if (started) {
      return;
    }
    started = true;
    // iOS: Ambient respects the silent switch and mixes with other audio.
    // Android: Ambient would use the notification stream, which is often
    // muted; Playback uses the media volume the player expects.
    Sound.setCategory(Platform.OS === 'ios' ? 'Ambient' : 'Playback', true);
    const names = Object.keys(files) as SoundName[];
    await Promise.all(
      names.map(async name => {
        const sound = await load(name);
        if (sound) {
          loaded[name] = sound;
        }
      }),
    );
  },

  play(name: SoundName) {
    if (!useSettingsStore.getState().soundEnabled) {
      return;
    }
    const sound = loaded[name];
    if (!sound) {
      return;
    }
    // Restart from the top so fast repeats still sound.
    sound.stop(() => sound.play());
  },
};
