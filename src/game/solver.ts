import {
  checkPour,
  isSolved,
  isTubeComplete,
  isUniform,
  pour,
  topRunLength,
} from './rules';
import { Board, Move } from './types';

export type SolveResult =
  | { readonly status: 'solved'; readonly moves: readonly Move[] }
  | { readonly status: 'unsolvable' }
  | { readonly status: 'limit' };

export const DEFAULT_NODE_LIMIT = 150_000;

/** Same key for boards that differ only in tube order. */
const boardKey = (board: Board): string =>
  board.tubes
    .map(t => t.join(','))
    .sort()
    .join('|');

type Candidate = { from: number; to: number; score: number };

/** Legal, non-pointless moves, best-looking first. */
const candidateMoves = (board: Board): Candidate[] => {
  const { tubes, capacity } = board;
  const firstEmpty = tubes.findIndex(t => t.length === 0);
  const out: Candidate[] = [];

  tubes.forEach((source, from) => {
    if (source.length === 0 || isTubeComplete(source, capacity)) {
      return;
    }
    const run = topRunLength(source);
    tubes.forEach((target, to) => {
      if (target.length === 0) {
        // All empty tubes are the same, so try only one. Moving a one-colour
        // tube into an empty tube never helps.
        if (to !== firstEmpty || isUniform(source)) {
          return;
        }
      }
      const check = checkPour(board, from, to);
      if (!check.ok) {
        return;
      }
      let score = 0;
      if (target.length > 0) {
        score += 10; // stacking on the same colour beats using an empty tube
      }
      if (check.amount === run) {
        score += 5; // the whole run moves, nothing is split
      }
      if (target.length + check.amount === capacity && isUniform(target)) {
        score += 20; // finishes a tube
      }
      if (run === source.length) {
        score += 3; // empties the source
      }
      out.push({ from, to, score });
    });
  });

  return out.sort((a, b) => b.score - a.score);
};

/**
 * Depth-first search with a visited set. Finds a solution, not always the
 * shortest one. Stops at `nodeLimit` so the UI thread never hangs.
 */
export const solve = (
  start: Board,
  nodeLimit = DEFAULT_NODE_LIMIT,
): SolveResult => {
  const visited = new Set<string>();
  const path: Move[] = [];
  let nodes = 0;
  let hitLimit = false;

  const search = (board: Board): boolean => {
    if (isSolved(board)) {
      return true;
    }
    if (nodes >= nodeLimit) {
      hitLimit = true;
      return false;
    }
    const key = boardKey(board);
    if (visited.has(key)) {
      return false;
    }
    visited.add(key);
    nodes++;

    for (const { from, to } of candidateMoves(board)) {
      const result = pour(board, from, to);
      if (!result) {
        continue;
      }
      path.push(result.move);
      if (search(result.board)) {
        return true;
      }
      path.pop();
      if (hitLimit) {
        return false;
      }
    }
    return false;
  };

  if (search(start)) {
    return { status: 'solved', moves: [...path] };
  }
  return hitLimit ? { status: 'limit' } : { status: 'unsolvable' };
};

export type Hint =
  | { readonly kind: 'move'; readonly from: number; readonly to: number }
  | { readonly kind: 'undo' } // no way forward from here, player should undo
  | { readonly kind: 'none' }; // already solved, or solver gave up

export const getHint = (board: Board, nodeLimit = DEFAULT_NODE_LIMIT): Hint => {
  if (isSolved(board)) {
    return { kind: 'none' };
  }
  const result = solve(board, nodeLimit);
  if (result.status === 'solved') {
    const [first] = result.moves;
    return { kind: 'move', from: first.from, to: first.to };
  }
  return result.status === 'unsolvable' ? { kind: 'undo' } : { kind: 'none' };
};
