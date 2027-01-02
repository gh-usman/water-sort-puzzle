import { bonusNumber, isBonusLevel } from './levels';
import { LEVEL_SEEDS } from './levelSeeds';
import { createRng, shuffle } from './random';
import { isTubeComplete } from './rules';
import { solve } from './solver';
import { Board, ColorId, Level, LevelConfig, Tube } from './types';

export const MAX_COLORS = 14;
export const TUBE_CAPACITY = 4;
const MAX_ATTEMPTS = 200;
/** A deal the solver cannot finish quickly is dropped, so loading stays fast. */
const DEAL_NODE_LIMIT = 1500;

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
 * Difficulty curve: three easy levels to learn on, then a jump to 7 colours at
 * level 4 and quickly up from there. `fromLevel` is the first level of a band.
 */
export const DIFFICULTY_BANDS: ReadonlyArray<{
  fromLevel: number;
  colors: number;
}> = [
  { fromLevel: 1, colors: 3 },
  { fromLevel: 2, colors: 4 },
  { fromLevel: 3, colors: 5 },
  { fromLevel: 4, colors: 7 },
  { fromLevel: 6, colors: 8 },
  { fromLevel: 9, colors: 9 },
  { fromLevel: 13, colors: 10 },
  { fromLevel: 18, colors: 11 },
  { fromLevel: 26, colors: 12 },
  { fromLevel: 36, colors: 13 },
  { fromLevel: 51, colors: MAX_COLORS },
];

/** Bonus levels are a breather: fewer colours and one more empty tube. */
const BONUS_MIN_COLORS = 5;
const BONUS_MAX_COLORS = 9;

export const colorsForLevel = (levelId: number): number => {
  if (isBonusLevel(levelId)) {
    return Math.min(
      BONUS_MIN_COLORS + bonusNumber(levelId) - 1,
      BONUS_MAX_COLORS,
    );
  }
  let colors = DIFFICULTY_BANDS[0].colors;
  for (const band of DIFFICULTY_BANDS) {
    if (levelId >= band.fromLevel) {
      colors = band.colors;
    }
  }
  return colors;
};

/**
 * The first levels use hand-picked seeds (see levelSeeds.ts) so they get harder
 * in order. Later ones have so many colours that any deal is hard.
 */
export const levelConfig = (levelId: number): LevelConfig => {
  const mystery = isBonusLevel(levelId);
  return {
    colors: colorsForLevel(levelId),
    emptyTubes: mystery ? 3 : 2,
    capacity: TUBE_CAPACITY,
    seed: LEVEL_SEEDS[levelId - 1] ?? levelSeed(levelId),
    mystery,
  };
};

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
    const result = solve(board, DEAL_NODE_LIMIT);
    if (result.status === 'solved') {
      return { board, parMoves: result.moves.length };
    }
  }
  throw new Error(
    `Could not generate a solvable board for seed ${config.seed}`,
  );
};

export const generateLevel = (levelId: number): Level => {
  if (!Number.isInteger(levelId) || levelId === 0) {
    throw new Error(`Invalid level id: ${levelId}`);
  }
  const config = levelConfig(levelId);
  const { board, parMoves } = generateBoard(config);
  return { id: levelId, config, board, parMoves };
};
