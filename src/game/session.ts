import { isSolved, pour, unpour } from './rules';
import { Board, Move } from './types';

/** One play-through of a level: where it started, where it is, and how it got there. */
export type GameSession = {
  readonly initial: Board;
  readonly board: Board;
  readonly history: readonly Move[];
  readonly undosLeft: number;
};

/** Free undos per level; more come from a rewarded ad. */
export const DEFAULT_UNDOS = 1;

export const createSession = (
  initial: Board,
  undos = DEFAULT_UNDOS,
): GameSession => ({
  initial,
  board: initial,
  history: [],
  undosLeft: undos,
});

/** Returns the same session when the move is not allowed. */
export const playMove = (
  session: GameSession,
  from: number,
  to: number,
): GameSession => {
  const result = pour(session.board, from, to);
  if (!result) {
    return session;
  }
  return {
    ...session,
    board: result.board,
    history: [...session.history, result.move],
  };
};

export const canUndo = (session: GameSession): boolean =>
  session.history.length > 0 && session.undosLeft > 0;

export const undo = (session: GameSession): GameSession => {
  if (!canUndo(session)) {
    return session;
  }
  const last = session.history[session.history.length - 1];
  return {
    ...session,
    board: unpour(session.board, last),
    history: session.history.slice(0, -1),
    undosLeft: session.undosLeft - 1,
  };
};

export const addUndos = (session: GameSession, count: number): GameSession => ({
  ...session,
  undosLeft: session.undosLeft + count,
});

/** Back to the start. Undo count is kept, so restart is not a free refill. */
export const restart = (session: GameSession): GameSession => ({
  ...session,
  board: session.initial,
  history: [],
});

export const isSessionWon = (session: GameSession): boolean =>
  isSolved(session.board);

export const moveCount = (session: GameSession): number =>
  session.history.length;
