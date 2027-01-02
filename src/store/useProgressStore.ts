import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isBonusLevel } from '../game';
import { storageKeys, zustandStorage } from '../util/storage';

export const STARTING_COINS = 100;
export const HINT_COST = 20;
export const EXTRA_TUBE_COST = 30;

/**
 * Coins for finishing a level: more the first time, more for more stars, and
 * a lot more for a bonus level.
 */
export const coinReward = (
  stars: 1 | 2 | 3,
  firstTime: boolean,
  bonus = false,
): number => {
  if (!firstTime) {
    return 5;
  }
  return bonus ? 40 + stars * 20 : 10 + stars * 5;
};

type ProgressState = {
  /** Highest level the player may open. */
  unlockedLevel: number;
  /** Best stars per level id. */
  stars: Record<number, 1 | 2 | 3>;
  coins: number;
  /** Records a win and returns the coins it paid. */
  completeLevel: (levelId: number, stars: 1 | 2 | 3) => number;
  /** Returns false (and spends nothing) when there are not enough coins. */
  spendCoins: (amount: number) => boolean;
  addCoins: (amount: number) => void;
  resetProgress: () => void;
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      unlockedLevel: 1,
      stars: {},
      coins: STARTING_COINS,

      completeLevel: (levelId, stars) => {
        const state = get();
        const firstTime = state.stars[levelId] === undefined;
        const reward = coinReward(stars, firstTime, isBonusLevel(levelId));
        set({
          unlockedLevel: Math.max(state.unlockedLevel, levelId + 1),
          stars: {
            ...state.stars,
            [levelId]: Math.max(stars, state.stars[levelId] ?? 0) as 1 | 2 | 3,
          },
          coins: state.coins + reward,
        });
        return reward;
      },

      spendCoins: amount => {
        if (get().coins < amount) {
          return false;
        }
        set(s => ({ coins: s.coins - amount }));
        return true;
      },

      addCoins: amount => set(s => ({ coins: s.coins + amount })),

      resetProgress: () =>
        set({ unlockedLevel: 1, stars: {}, coins: STARTING_COINS }),
    }),
    { name: storageKeys.progress, storage: zustandStorage },
  ),
);
