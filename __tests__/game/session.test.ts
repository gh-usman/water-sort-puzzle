import {
  Board,
  canUndo,
  createSession,
  isSessionWon,
  moveCount,
  playMove,
  restart,
  undo,
} from '../../src/game';

const start: Board = { tubes: [[0, 1], [1, 0], [], []], capacity: 2 };

describe('session', () => {
  it('plays, undoes and wins', () => {
    let s = createSession(start, 3);
    s = playMove(s, 0, 2); // 1 -> tube 2
    s = playMove(s, 1, 3); // 0 -> tube 3
    expect(moveCount(s)).toBe(2);

    s = undo(s);
    expect(s.board.tubes).toEqual([[0], [1, 0], [1], []]);
    expect(s.undosLeft).toBe(2);

    s = playMove(s, 1, 0); // 0 onto 0
    s = playMove(s, 1, 2); // 1 onto 1
    expect(isSessionWon(s)).toBe(true);
  });

  it('ignores illegal moves', () => {
    const s = createSession(start);
    expect(playMove(s, 2, 0)).toBe(s);
  });

  it('stops undo when none are left or there is no history', () => {
    let s = createSession(start, 1);
    expect(canUndo(s)).toBe(false);
    s = playMove(s, 0, 2);
    s = playMove(s, 1, 3);
    s = undo(s);
    expect(canUndo(s)).toBe(false);
    expect(undo(s)).toBe(s);
  });

  it('restart goes back to the start and keeps the undo count', () => {
    let s = createSession(start, 2);
    s = playMove(s, 0, 2);
    s = undo(s);
    s = playMove(s, 0, 2);
    s = restart(s);
    expect(s.board).toEqual(start);
    expect(s.history).toEqual([]);
    expect(s.undosLeft).toBe(1);
  });
});
