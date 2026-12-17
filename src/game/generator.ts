import { createRng, shuffle } from './random';
import { isTubeComplete } from './rules';
import { solve } from './solver';
import { Board, ColorId, Level, LevelConfig, Tube } from './types';

export const MAX_COLORS = 12;
export const TUBE_CAPACITY = 4;
const MAX_ATTEMPTS = 40;

/** Stable per-level seed, so level 37 is the same puzzle on every phone. */
/* eslint-disable no-bitwise -- integer hash */
export const levelSeed = (levelId: number): number => {
  let h = 2166136261 ^ levelId;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};
/* eslint-enable no-bitwise */

/**
 * Slow difficulty curve: each band adds one colour and lasts longer than the
 * one before, so 12 colours arrive only at level 301 and stay from there on.
 * `fromLevel` is the first level of each band.
 */
export const DIFFICULTY_BANDS: ReadonlyArray<{
  fromLevel: number;
  colors: number;
}> = [
  { fromLevel: 1, colors: 3 },
  { fromLevel: 6, colors: 4 },
  { fromLevel: 16, colors: 5 },
  { fromLevel: 31, colors: 6 },
  { fromLevel: 51, colors: 7 },
  { fromLevel: 81, colors: 8 },
  { fromLevel: 121, colors: 9 },
  { fromLevel: 171, colors: 10 },
  { fromLevel: 231, colors: 11 },
  { fromLevel: 301, colors: MAX_COLORS },
];

export const colorsForLevel = (levelId: number): number => {
  let colors = DIFFICULTY_BANDS[0].colors;
  for (const band of DIFFICULTY_BANDS) {
    if (levelId >= band.fromLevel) {
      colors = band.colors;
    }
  }
  return colors;
};

/** Always 2 empty tubes; that keeps every level fair with capacity 4. */
export const levelConfig = (levelId: number): LevelConfig => ({
  colors: colorsForLevel(levelId),
  emptyTubes: 2,
  capacity: TUBE_CAPACITY,
  seed: levelSeed(levelId),
});

const dealBoard = (config: LevelConfig, rng: () => number): Board => {
  const pool: ColorId[] = [];
  for (let color = 0; color < config.colors; color++) {
    for (let i = 0; i < config.capacity; i++) {
      pool.push(color);
    }
  }
  const mixed = shuffle(pool, rng);
  const tubes: Tube[] = [];
  for (let t = 0; t < config.colors; t++) {
    tubes.push(mixed.slice(t * config.capacity, (t + 1) * config.capacity));
  }
  for (let e = 0; e < config.emptyTubes; e++) {
    tubes.push([]);
  }
  return { tubes, capacity: config.capacity };
};

/** A deal is too easy if any tube starts already sorted. */
const isTooEasy = (board: Board): boolean =>
  board.tubes.some(t => t.length > 0 && isTubeComplete(t, board.capacity));

export const generateBoard = (
  config: LevelConfig,
): { board: Board; parMoves: number } => {
  const rng = createRng(config.seed);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const board = dealBoard(config, rng);
    if (isTooEasy(board)) {
      continue;
    }
    const result = solve(board);
    if (result.status === 'solved') {
      return { board, parMoves: result.moves.length };
    }
  }
  throw new Error(
    `Could not generate a solvable board for seed ${config.seed}`,
  );
};

export const generateLevel = (levelId: number): Level => {
  if (!Number.isInteger(levelId) || levelId < 1) {
    throw new Error(`Invalid level id: ${levelId}`);
  }
  const config = levelConfig(levelId);
  const { board, parMoves } = generateBoard(config);
  return { id: levelId, config, board, parMoves };
};
