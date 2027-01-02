import {
  bonusAfter,
  createSession,
  generateLevel,
  hiddenCounts,
  levelsToBonus,
  levelToPlay,
  nextLevelId,
  playMove,
  undo,
} from '../../src/game';

describe('bonus levels', () => {
  it('come after every seventh level', () => {
    expect([6, 7, 8, 14].map(bonusAfter)).toEqual([null, -1, null, -2]);
    expect([1, 7, 8].map(levelsToBonus)).toEqual([7, 1, 7]);
  });

  it('are played once, then skipped', () => {
    expect(nextLevelId(6, {})).toBe(7);
    expect(nextLevelId(7, {})).toBe(-1);
    expect(nextLevelId(-1, {})).toBe(8);
    expect(nextLevelId(7, { [-1]: 3 })).toBe(8);
    expect(levelToPlay(1, {})).toBe(1);
    expect(levelToPlay(8, {})).toBe(-1);
    expect(levelToPlay(8, { [-1]: 1 })).toBe(8);
  });

  it('are mystery levels with an extra empty tube', () => {
    expect(generateLevel(-1).config).toMatchObject({
      mystery: true,
      emptyTubes: 3,
    });
  });
});

it('hides colours until they have been on top', () => {
  let session = createSession({ tubes: [[0, 1, 1], [1, 0], []], capacity: 4 });
  expect(hiddenCounts(session)).toEqual([1, 1, 0]);
  session = playMove(session, 0, 2);
  expect(hiddenCounts(session)).toEqual([0, 1, 0]);
  // pouring back on top does not hide it again
  session = playMove(session, 1, 0);
  expect(hiddenCounts(session)).toEqual([0, 0, 0]);
  session = undo(session);
  expect(hiddenCounts(session)).toEqual([0, 1, 0]);
});
