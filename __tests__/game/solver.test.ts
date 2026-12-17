import { Board, getHint, isSolved, pour, solve } from '../../src/game';

const replay = (board: Board, moves: readonly { from: number; to: number }[]) =>
  moves.reduce((b, m) => {
    const r = pour(b, m.from, m.to);
    if (!r) {
      throw new Error(`illegal move ${m.from}->${m.to}`);
    }
    return r.board;
  }, board);

describe('solver', () => {
  it('solves a small board and the moves really work', () => {
    const board: Board = {
      tubes: [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []],
      capacity: 4,
    };
    const result = solve(board);
    expect(result.status).toBe('solved');
    if (result.status === 'solved') {
      expect(isSolved(replay(board, result.moves))).toBe(true);
    }
  });

  it('reports an unsolvable board', () => {
    const board: Board = { tubes: [[0, 1, 0, 1], [1, 0, 1, 0]], capacity: 4 };
    expect(solve(board).status).toBe('unsolvable');
    expect(getHint(board)).toEqual({ kind: 'undo' });
  });

  it('returns no hint on a solved board', () => {
    expect(getHint({ tubes: [[0, 0], []], capacity: 2 })).toEqual({ kind: 'none' });
  });

  it('gives a legal first move as a hint', () => {
    const board: Board = { tubes: [[0, 1], [1, 0], []], capacity: 2 };
    const hint = getHint(board);
    expect(hint.kind).toBe('move');
    if (hint.kind === 'move') {
      expect(pour(board, hint.from, hint.to)).not.toBeNull();
    }
  });

  it('stops at the node limit', () => {
    const board: Board = {
      tubes: [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []],
      capacity: 4,
    };
    expect(solve(board, 1).status).toBe('limit');
  });
});
