import {
  addEmptyTube,
  Board,
  checkPour,
  isSolved,
  isStuck,
  isTubeComplete,
  pour,
  topRunLength,
  unpour,
  validMoves,
} from '../../src/game';

const board = (tubes: number[][], capacity = 4): Board => ({ tubes, capacity });

describe('rules', () => {
  it('counts the top run', () => {
    expect(topRunLength([0, 1, 1])).toBe(2);
    expect(topRunLength([2, 2, 2, 2])).toBe(4);
    expect(topRunLength([])).toBe(0);
  });

  it('pours the whole top run into an empty tube', () => {
    const result = pour(board([[0, 1, 1], []]), 0, 1);
    expect(result?.board.tubes).toEqual([[0], [1, 1]]);
    expect(result?.move).toEqual({ from: 0, to: 1, amount: 2, color: 1 });
  });

  it('pours only what fits', () => {
    const result = pour(board([[0, 1, 1, 1], [2, 2, 1]]), 0, 1);
    expect(result?.board.tubes).toEqual([[0, 1, 1], [2, 2, 1, 1]]);
    expect(result?.move.amount).toBe(1);
  });

  it('does not change the original board', () => {
    const start = board([[0, 1], []]);
    pour(start, 0, 1);
    expect(start.tubes).toEqual([[0, 1], []]);
  });

  it('blocks illegal pours with a reason', () => {
    const b = board([[0, 1], [0, 0, 0, 2], [], [3, 3, 3, 3], [2]]);
    expect(checkPour(b, 0, 0)).toEqual({ ok: false, reason: 'same-tube' });
    expect(checkPour(b, 2, 0)).toEqual({ ok: false, reason: 'source-empty' });
    expect(checkPour(b, 0, 1)).toEqual({ ok: false, reason: 'target-full' });
    expect(checkPour(b, 0, 4)).toEqual({ ok: false, reason: 'color-mismatch' });
    expect(checkPour(b, 3, 2)).toEqual({ ok: false, reason: 'source-complete' });
    expect(checkPour(b, 0, 9)).toEqual({ ok: false, reason: 'invalid-index' });
    expect(pour(b, 0, 4)).toBeNull();
  });

  it('unpour reverses pour', () => {
    const start = board([[0, 1, 1, 1], [2, 2, 1], []]);
    const result = pour(start, 0, 1)!;
    expect(unpour(result.board, result.move)).toEqual(start);
  });

  it('detects complete tubes and a solved board', () => {
    expect(isTubeComplete([1, 1, 1, 1], 4)).toBe(true);
    expect(isTubeComplete([1, 1, 1], 4)).toBe(false);
    expect(isSolved(board([[0, 0, 0, 0], [], [1, 1, 1, 1]]))).toBe(true);
    expect(isSolved(board([[0, 0, 0], [0], [1, 1, 1, 1]]))).toBe(false);
  });

  it('skips pointless moves when asked', () => {
    const b = board([[1, 1], [], [0, 1]]);
    expect(validMoves(b)).toContainEqual({ from: 0, to: 1 });
    expect(validMoves(b, true)).not.toContainEqual({ from: 0, to: 1 });
  });

  it('detects a stuck board', () => {
    expect(isStuck(board([[0, 1, 0, 1], [1, 0, 1, 0]]))).toBe(true);
    expect(isStuck(board([[0, 1], [1, 0, 1, 0], []]))).toBe(false);
    expect(isStuck(board([[0, 0, 0, 0], [1, 1, 1, 1]]))).toBe(false);
  });

  it('adds an empty tube', () => {
    expect(addEmptyTube(board([[0]])).tubes).toEqual([[0], []]);
  });
});
