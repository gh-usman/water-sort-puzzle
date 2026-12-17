import {
  generateLevel,
  isSolved,
  isTubeComplete,
  levelConfig,
  MAX_COLORS,
  pour,
  solve,
} from '../../src/game';

describe('generator', () => {
  it('ramps difficulty and caps at the max colours', () => {
    expect(levelConfig(1).colors).toBe(3);
    expect(levelConfig(5).colors).toBe(3);
    expect(levelConfig(6).colors).toBe(4);
    expect(levelConfig(120).colors).toBe(8);
    expect(levelConfig(300).colors).toBe(11);
    expect(levelConfig(301).colors).toBe(MAX_COLORS);
    expect(levelConfig(5000).colors).toBe(MAX_COLORS);
  });

  it('is deterministic per level', () => {
    expect(generateLevel(12).board).toEqual(generateLevel(12).board);
    expect(generateLevel(12).board).not.toEqual(generateLevel(13).board);
  });

  it('rejects bad level ids', () => {
    expect(() => generateLevel(0)).toThrow();
    expect(() => generateLevel(1.5)).toThrow();
  });

  it.each([1, 6, 16, 31, 51, 81, 121, 171, 231, 301, 1000])('level %i is valid and solvable', id => {
    const level = generateLevel(id);
    const { colors, emptyTubes, capacity } = level.config;
    const { tubes } = level.board;

    expect(tubes).toHaveLength(colors + emptyTubes);
    expect(tubes.filter(t => t.length === 0)).toHaveLength(emptyTubes);

    // every colour appears exactly `capacity` times
    const counts = new Map<number, number>();
    tubes.flat().forEach(c => counts.set(c, (counts.get(c) ?? 0) + 1));
    expect(counts.size).toBe(colors);
    counts.forEach(n => expect(n).toBe(capacity));

    // no tube starts already sorted
    expect(tubes.some(t => t.length > 0 && isTubeComplete(t, capacity))).toBe(false);

    const result = solve(level.board);
    expect(result.status).toBe('solved');
    if (result.status === 'solved') {
      const end = result.moves.reduce((b, m) => pour(b, m.from, m.to)!.board, level.board);
      expect(isSolved(end)).toBe(true);
    }
    expect(level.parMoves).toBeGreaterThan(0);
  });
});
