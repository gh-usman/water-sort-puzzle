import { create } from 'zustand';
import NativePlayGames from '../specs/NativePlayGames';

type PlayGamesStatus = 'unavailable' | 'checking' | 'signedOut' | 'signedIn';

export const usePlayGamesStore = create<{ status: PlayGamesStatus }>(() => ({
  status: NativePlayGames ? 'checking' : 'unavailable',
}));

const track = async (request: () => Promise<boolean>): Promise<boolean> => {
  usePlayGamesStore.setState({ status: 'checking' });
  // Any failure (offline, no Play Games app) just means "not signed in":
  // the game never depends on it.
  const signedIn = await request().catch(() => false);
  usePlayGamesStore.setState({ status: signedIn ? 'signedIn' : 'signedOut' });
  return signedIn;
};

export const playGamesService = {
  /** Reads the result of the automatic sign-in the SDK does at launch. */
  async refresh() {
    const native = NativePlayGames;
    if (native) {
      await track(() => native.isAuthenticated());
    }
  },
  /** Shows Google's sign-in prompt. Resolves to whether it worked. */
  async signIn(): Promise<boolean> {
    const native = NativePlayGames;
    return native ? track(() => native.signIn()) : false;
  },
};
