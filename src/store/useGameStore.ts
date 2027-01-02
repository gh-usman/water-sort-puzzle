import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Board,
  Move,
  addEmptyTube,
  addUndos,
  createSession,
  GameSession,
  generateLevel,
  isSessionWon,
  isStuck,
  Level,
  moveCount,
  playMove,
  restart,
  solve,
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

export type WinResult = {
  stars: 1 | 2 | 3;
  /** Coins this win paid, including the doubled part. */
  coins: number;
  moves: number;
  doubled: boolean;
};

/** How a hint or tube is paid for: coins, or a rewarded ad already watched. */
export type Payment = 'coins' | 'ad';

/** Undos one rewarded ad gives. */
export const AD_UNDOS = 2;

/** Why a paid action did not happen, so the UI can say so. */
export type ActionResult =
  | 'ok'
  | 'no-coins'
  | 'not-needed'
  | 'no-way-forward'
  | 'already-shown';

/** Low enough that a hint never freezes a slow phone. */
const HINT_NODE_LIMIT = 15_000;

/** The rest of a solution, good only while the board is still `board`. */
type HintPlan = { board: Board; moves: readonly Move[] };

type GameState = {
  level: Level | null;
  session: GameSession | null;
  status: GameStatus;
  extraTubeUsed: boolean;
  hint: ActiveHint | null;
  /**
   * Solution the hints follow. Solving again for each hint can go in circles,
   * because every new solution may start by taking back the last move.
   */
  hintPlan: HintPlan | null;
  win: WinResult | null;
  loadLevel: (levelId: number, force?: boolean) => void;
  clearSession: () => void;
  commitMove: (from: number, to: number) => void;
  undoMove: () => void;
  /** Reward of the undo ad. */
  refillUndos: () => void;
  /** Reward of the double coins ad. Pays once per win. */
  doubleWinCoins: () => void;
  restartLevel: () => void;
  addExtraTube: (payment?: Payment) => ActionResult;
  requestHint: (payment?: Payment) => ActionResult;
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
      hintPlan: null,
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
        const { session, level, hintPlan } = get();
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
          win = { stars, coins, moves, doubled: false };
        }
        const [planned, ...rest] =
          hintPlan?.board === session.board ? hintPlan.moves : [];
        const followsPlan = planned?.from === from && planned.to === to;
        set({
          session: next,
          status,
          hint: null,
          hintPlan: followsPlan ? { board: next.board, moves: rest } : null,
          win,
        });
      },

      undoMove: () => {
        const { session } = get();
        if (!session) {
          return;
        }
        const next = undo(session);
        set({ session: next, status: statusOf(next), hint: null });
      },

      refillUndos: () => {
        const { session } = get();
        if (session) {
          set({ session: addUndos(session, AD_UNDOS) });
        }
      },

      doubleWinCoins: () => {
        const { win } = get();
        if (!win || win.doubled) {
          return;
        }
        useProgressStore.getState().addCoins(win.coins);
        set({ win: { ...win, coins: win.coins * 2, doubled: true } });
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

      addExtraTube: (payment = 'coins') => {
        const { session, extraTubeUsed } = get();
        if (!session || extraTubeUsed) {
          return 'not-needed';
        }
        if (
          payment === 'coins' &&
          !useProgressStore.getState().spendCoins(EXTRA_TUBE_COST)
        ) {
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

      requestHint: (payment = 'coins') => {
        const { session, status, hint: activeHint, hintPlan } = get();
        if (!session || status === 'won') {
          return 'not-needed';
        }
        if (activeHint !== null) {
          return 'already-shown';
        }
        let plan = hintPlan;
        if (plan?.board !== session.board) {
          const solution = solve(session.board, HINT_NODE_LIMIT);
          if (solution.status !== 'solved') {
            // Free: tell the player to undo instead of charging for nothing.
            return 'no-way-forward';
          }
          plan = { board: session.board, moves: solution.moves };
        }
        const [next] = plan.moves;
        if (
          payment === 'coins' &&
          !useProgressStore.getState().spendCoins(HINT_COST)
        ) {
          return 'no-coins';
        }
        set({ hint: { from: next.from, to: next.to }, hintPlan: plan });
        return 'ok';
      },
    }),
    {
      name: storageKeys.game,
      storage: zustandStorage,
      partialize: state =>
        state.status === 'won'
          ? {
              level: null,
              session: null,
              status: 'playing',
              extraTubeUsed: false,
            }
          : {
              level: state.level,
              session: state.session,
              status: state.status,
              extraTubeUsed: state.extraTubeUsed,
            },
    },
  ),
);
