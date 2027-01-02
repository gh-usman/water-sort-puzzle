/**
 * Picks the seeds of the first levels so each one is as hard as planned:
 *   node scripts/pick-level-seeds.js
 * Hardness is how often a casual player (who mostly stacks matching colours,
 * never undoes) wins. Writes src/game/levelSeeds.ts. Run again after changing
 * DIFFICULTY_BANDS or the generator; players then get different boards.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

require.extensions['.ts'] = (module, file) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: 'CommonJS', target: 'ES2022' },
    }).outputText,
    file,
  );
const game = require('../src/game/index.ts');

const LEVELS = 100;
/** Early levels vary most, so they get more boards to choose from. */
const candidatesFor = level => (level <= 12 ? 50 : 12);
const PLAYS = 80;
/** Wanted win rate of the casual player. */
const targetWinRate = level => {
  const firstLevels = [1, 0.95, 0.75, 0.4, 0.35, 0.25, 0.2, 0.15];
  return firstLevels[level - 1] ?? Math.max(0.1 - (level - 9) * 0.01, 0);
};

const casualPlayerWins = (start, rng) => {
  let board = start;
  for (let n = 0; n < 300; n++) {
    if (game.isSolved(board)) {
      return true;
    }
    const moves = game.validMoves(board, true);
    if (moves.length === 0) {
      return false;
    }
    const stacking = moves.filter(m => board.tubes[m.to].length > 0);
    const pool = stacking.length > 0 && rng() < 0.85 ? stacking : moves;
    const { from, to } = pool[Math.floor(rng() * pool.length)];
    board = game.pour(board, from, to).board;
  }
  return false;
};

const winRate = (board, rng) => {
  let wins = 0;
  for (let i = 0; i < PLAYS; i++) {
    wins += casualPlayerWins(board, rng) ? 1 : 0;
  }
  return wins / PLAYS;
};

const pickSeed = level => {
  const target = targetWinRate(level);
  const { colors, emptyTubes, capacity } = game.levelConfig(level);
  let best = null;
  for (let i = 0; i < candidatesFor(level); i++) {
    const seed = level * 1000 + i;
    const { board } = game.generateBoard({ colors, emptyTubes, capacity, seed });
    const rate = winRate(board, game.createRng(seed));
    const miss = Math.abs(rate - target);
    if (!best || miss < best.miss) {
      best = { seed, rate, miss, colors };
    }
  }
  return best;
};

const picks = Array.from({ length: LEVELS }, (_, i) => pickSeed(i + 1));
picks.forEach((p, i) =>
  console.log(`level ${i + 1}: ${p.colors} colours, casual win rate ${p.rate.toFixed(2)}`),
);
fs.writeFileSync(
  path.join(__dirname, '../src/game/levelSeeds.ts'),
  `/** Written by scripts/pick-level-seeds.js. Index 0 is level 1. */
// prettier-ignore
export const LEVEL_SEEDS: readonly number[] = [
${Array.from({ length: Math.ceil(LEVELS / 10) }, (_, r) =>
  `  ${picks.slice(r * 10, r * 10 + 10).map(p => p.seed).join(', ')},`,
).join('\n')}
];
`,
);
