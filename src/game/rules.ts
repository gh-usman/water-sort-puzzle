import { Board, ColorId, Move, PourCheck, Tube } from './types';

export const topColor = (tube: Tube): ColorId | undefined =>
  tube[tube.length - 1];

/** How many segments of the top colour sit together at the top. */
export const topRunLength = (tube: Tube): number => {
  const color = topColor(tube);
  if (color === undefined) {
    return 0;
  }
  let run = 0;
  for (let i = tube.length - 1; i >= 0 && tube[i] === color; i--) {
    run++;
  }
  return run;
};

export const freeSpace = (tube: Tube, capacity: number): number =>
  capacity - tube.length;

export const isUniform = (tube: Tube): boolean =>
  tube.every(c => c === tube[0]);

/** Full and one colour. */
export const isTubeComplete = (tube: Tube, capacity: number): boolean =>
  tube.length === capacity && isUniform(tube);

/** Solved when every tube is either empty or complete. */
export const isSolved = (board: Board): boolean =>
  board.tubes.every(t => t.length === 0 || isTubeComplete(t, board.capacity));

export const checkPour = (
  board: Board,
  from: number,
  to: number,
): PourCheck => {
  const { tubes, capacity } = board;
  if (from === to) {
    return { ok: false, reason: 'same-tube' };
  }
  const source = tubes[from];
  const target = tubes[to];
  if (!source || !target) {
    return { ok: false, reason: 'invalid-index' };
  }
  const color = topColor(source);
  if (color === undefined) {
    return { ok: false, reason: 'source-empty' };
  }
  if (isTubeComplete(source, capacity)) {
    return { ok: false, reason: 'source-complete' };
  }
  const space = freeSpace(target, capacity);
  if (space === 0) {
    return { ok: false, reason: 'target-full' };
  }
  const targetTop = topColor(target);
  if (targetTop !== undefined && targetTop !== color) {
    return { ok: false, reason: 'color-mismatch' };
  }
  return { ok: true, amount: Math.min(topRunLength(source), space), color };
};

const replaceTubes = (board: Board, changes: Record<number, Tube>): Board => ({
  ...board,
  tubes: board.tubes.map((t, i) => changes[i] ?? t),
});

/** Pure: returns a new board and the move, or null if the pour is not allowed. */
export const pour = (
  board: Board,
  from: number,
  to: number,
): { board: Board; move: Move } | null => {
  const check = checkPour(board, from, to);
  if (!check.ok) {
    return null;
  }
  const source = board.tubes[from];
  const target = board.tubes[to];
  const next = replaceTubes(board, {
    [from]: source.slice(0, source.length - check.amount),
    [to]: [...target, ...Array<ColorId>(check.amount).fill(check.color)],
  });
  return {
    board: next,
    move: { from, to, amount: check.amount, color: check.color },
  };
};

/** Reverses a move made by `pour`. */
export const unpour = (board: Board, move: Move): Board => {
  const source = board.tubes[move.from];
  const target = board.tubes[move.to];
  return replaceTubes(board, {
    [move.from]: [...source, ...Array<ColorId>(move.amount).fill(move.color)],
    [move.to]: target.slice(0, target.length - move.amount),
  });
};

/**
 * All legal pours. With `skipPointless`, drops moves that never help:
 * pouring a single-colour tube into an empty one.
 */
export const validMoves = (
  board: Board,
  skipPointless = false,
): Array<{ from: number; to: number }> => {
  const moves: Array<{ from: number; to: number }> = [];
  board.tubes.forEach((source, from) => {
    board.tubes.forEach((target, to) => {
      if (!checkPour(board, from, to).ok) {
        return;
      }
      if (skipPointless && target.length === 0 && isUniform(source)) {
        return;
      }
      moves.push({ from, to });
    });
  });
  return moves;
};

/** True when the player has no useful move left (and has not won). */
export const isStuck = (board: Board): boolean =>
  !isSolved(board) && validMoves(board, true).length === 0;

/** Power-up: one extra empty tube. */
export const addEmptyTube = (board: Board): Board => ({
  ...board,
  tubes: [...board.tubes, []],
});
