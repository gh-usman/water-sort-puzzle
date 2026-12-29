import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  addEmptyTube,
  createSession,
  GameSession,
  generateLevel,
  getHint,
  isSessionWon,
  isStuck,
  Level,
  moveCount,
  playMove,
  restart,
  starsFor,
  undo,
} from '../game';
import { storageKeys, zustandStorage } from '../util/storage';
import {
  EXTRA_TUBE_COST,
  HINT_COST,
  useProgressStore,
} from './useProgressStore';

export type GameStatus = 'playing' | 'won' | 'stuck';

export type ActiveHint = { from: number; to: number };

export type WinResult = { stars: 1 | 2 | 3; coins: number; moves: number };

/** Why a paid action did not happen, so the UI can say so. */
export type ActionResult =
  | 'ok'
  | 'no-coins'
  | 'not-needed'
  | 'no-way-forward'
  | 'already-shown';

const HINT_NODE_LIMIT = 60_000;

type GameState = {
  level: Level | null;
  session: GameSession | null;
  status: GameStatus;
  extraTubeUsed: boolean;
  hint: ActiveHint | null;
  win: WinResult | null;
  loadLevel: (levelId: number, force?: boolean) => void;
  clearSession: () => void;
  commitMove: (from: number, to: number) => void;
  undoMove: () => void;
  restartLevel: () => void;
  addExtraTube: () => ActionResult;
  requestHint: () => ActionResult;
};

const statusOf = (session: GameSession): GameStatus => {
  if (isSessionWon(session)) {
    return 'won';
  }
  return isStuck(session.board) ? 'stuck' : 'playing';
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      level: null,
      session: null,
      status: 'playing',
      extraTubeUsed: false,
      hint: null,
      win: null,

      loadLevel: (levelId, force = false) => {
        const current = get();
        // Resume saved in-progress session when re-opening the same level.
        if (
          !force &&
          current.level?.id === levelId &&
          current.session &&
          current.status !== 'won'
        ) {
          set({ hint: null, win: null });
          return;
        }
        const level = generateLevel(levelId);
        set({
          level,
          session: createSession(level.board),
          status: 'playing',
          extraTubeUsed: false,
          hint: null,
          win: null,
        });
      },

      clearSession: () =>
        set({
          level: null,
          session: null,
          status: 'playing',
          extraTubeUsed: false,
          hint: null,
          win: null,
        }),

      commitMove: (from, to) => {
        const { session, level } = get();
        if (!session || !level) {
          return;
        }
        const next = playMove(session, from, to);
        const status = statusOf(next);
        let win: WinResult | null = null;
        if (status === 'won') {
          const moves = moveCount(next);
          const stars = starsFor(moves, level.parMoves);
          const coins = useProgressStore
            .getState()
            .completeLevel(level.id, stars);
          win = { stars, coins, moves };
        }
        set({ session: next, status, hint: null, win });
      },

      undoMove: () => {
        const { session } = get();
        if (!session) {
          return;
        }
        const next = undo(session);
        set({ session: next, status: statusOf(next), hint: null });
      },

      restartLevel: () => {
        const { session, level } = get();
        if (!session || !level) {
          return;
        }
        // Keep session.initial so a purchased extra tube is not lost on restart.
        const next = restart(session);
        set({
          session: next,
          status: statusOf(next),
          hint: null,
        });
      },

      addExtraTube: () => {
        const { session, extraTubeUsed } = get();
        if (!session || extraTubeUsed) {
          return 'not-needed';
        }
        if (!useProgressStore.getState().spendCoins(EXTRA_TUBE_COST)) {
          return 'no-coins';
        }
        const board = addEmptyTube(session.board);
        // History stays valid: tube indexes only grow.
        const next = {
          ...session,
          board,
          initial: addEmptyTube(session.initial),
        };
        set({
          session: next,
          status: statusOf(next),
          extraTubeUsed: true,
          hint: null,
        });
        return 'ok';
      },

      requestHint: () => {
        const { session, status, hint: activeHint } = get();
        if (!session || status === 'won') {
          return 'not-needed';
        }
        if (activeHint !== null) {
          return 'already-shown';
        }
        const hint = getHint(session.board, HINT_NODE_LIMIT);
        if (hint.kind !== 'move') {
          // Free: tell the player to undo instead of charging for nothing.
          return hint.kind === 'undo' ? 'no-way-forward' : 'not-needed';
        }
        if (!useProgressStore.getState().spendCoins(HINT_COST)) {
          return 'no-coins';
        }
        set({ hint: { from: hint.from, to: hint.to } });
        return 'ok';
      },
    }),
    {
      name: storageKeys.game,
      storage: zustandStorage,
      partialize: state =>
        state.status === 'won'
          ? { level: null, session: null, status: 'playing', extraTubeUsed: false }
          : {
              level: state.level,
              session: state.session,
              status: state.status,
              extraTubeUsed: state.extraTubeUsed,
            },
    },
  ),
);
