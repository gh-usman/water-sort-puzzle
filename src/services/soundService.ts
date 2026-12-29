import { AppState, Image, Platform } from 'react-native';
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
  music: require('../assets/sounds/music.wav'),
};

export type SoundName = Exclude<keyof typeof files, 'music'>;

const MUSIC_VOLUME = 0.35;
const loaded: Partial<Record<keyof typeof files, Sound>> = {};
let started = false;

/**
 * Turns a bundled asset into a name react-native-sound can open:
 * a URL in debug (Metro) and on iOS release, a raw resource name on Android release.
 */
const sourceOf = (asset: number): string => {
  return Image.resolveAssetSource(asset)?.uri ?? '';
};

const load = (name: keyof typeof files) =>
  new Promise<Sound | null>(resolve => {
    // The empty basePath matters: when the callback is passed as the 2nd
    // argument, react-native-sound glues it onto the file name, which breaks
    // every file that is not an http URL (Android and iOS release builds).
    const sound = new Sound(sourceOf(files[name]), '', error => {
      resolve(error ? null : sound);
    });
  });

const musicWanted = () => {
  const s = useSettingsStore.getState();
  return s.musicEnabled && AppState.currentState === 'active';
};

const syncMusic = () => {
  const music = loaded.music;
  if (!music) {
    return;
  }
  if (musicWanted()) {
    if (!music.isPlaying()) {
      music.play();
    }
  } else {
    music.pause();
  }
};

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
    const names = Object.keys(files) as Array<keyof typeof files>;
    await Promise.all(
      names.map(async name => {
        const sound = await load(name);
        if (sound) {
          loaded[name] = sound;
        }
      }),
    );
    const music = loaded.music;
    if (music) {
      music.setNumberOfLoops(-1);
      music.setVolume(MUSIC_VOLUME);
    }
    syncMusic();
    useSettingsStore.subscribe(syncMusic);
    AppState.addEventListener('change', syncMusic);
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
