import {
  AD_UNDOS,
  coinReward,
  EXTRA_TUBE_COST,
  HINT_COST,
  useGameStore,
  useProgressStore,
} from '../../src/store';
import { DEFAULT_UNDOS, solve } from '../../src/game';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
  },
}));

const game = () => useGameStore.getState();
const coins = () => useProgressStore.getState().coins;

beforeEach(() => {
  useProgressStore.getState().resetProgress();
  game().loadLevel(1, true);
});

const winLevel = () => {
  const result = solve(game().level!.board);
  if (result.status !== 'solved') {
    throw new Error('level 1 should be solvable');
  }
  result.moves.forEach(({ from, to }) => game().commitMove(from, to));
};

describe('rewards without coins', () => {
  beforeEach(() => useProgressStore.setState({ coins: 0 }));

  it('gives a hint only when it was paid for by an ad', () => {
    expect(game().requestHint()).toBe('no-coins');
    expect(game().hint).toBeNull();
    expect(game().requestHint('ad')).toBe('ok');
    expect(game().hint).not.toBeNull();
    expect(coins()).toBe(0);
  });

  it('gives one tube per level for an ad', () => {
    const tubes = game().session!.board.tubes.length;
    expect(game().addExtraTube()).toBe('no-coins');
    expect(game().addExtraTube('ad')).toBe('ok');
    expect(game().session!.board.tubes).toHaveLength(tubes + 1);
    expect(game().addExtraTube('ad')).toBe('not-needed');
  });
});

it('still charges coins when the player has them', () => {
  const before = coins();
  game().requestHint();
  game().addExtraTube();
  expect(coins()).toBe(before - HINT_COST - EXTRA_TUBE_COST);
});

it('starts with one undo and an ad adds two', () => {
  expect(DEFAULT_UNDOS).toBe(1);
  expect(game().session!.undosLeft).toBe(1);
  game().refillUndos();
  expect(game().session!.undosLeft).toBe(1 + AD_UNDOS);
});

it('doubles the coins of a win once', () => {
  const before = coins();
  game().doubleWinCoins();
  expect(coins()).toBe(before);
  winLevel();
  const paid = coinReward(game().win!.stars, true);
  expect(coins()).toBe(before + paid);
  game().doubleWinCoins();
  game().doubleWinCoins();
  expect(coins()).toBe(before + paid * 2);
  expect(game().win).toMatchObject({ coins: paid * 2, doubled: true });
});

it.each([4, 20, 60, -2])('hints alone finish level %i', levelId => {
  useProgressStore.setState({ coins: 100_000 });
  game().loadLevel(levelId, true);
  for (let i = 0; i < 300 && game().status !== 'won'; i++) {
    expect(game().requestHint()).toBe('ok');
    const { from, to } = game().hint!;
    game().commitMove(from, to);
  }
  expect(game().status).toBe('won');
});

it('makes a new plan when the player leaves the hinted path', () => {
  game().loadLevel(4, true);
  useProgressStore.setState({ coins: 1000 });
  game().requestHint();
  const { from, to } = game().hint!;
  game().commitMove(from, to);
  game().undoMove();
  expect(game().requestHint()).toBe('ok');
  expect(game().hint).toEqual({ from, to });
});

it('pays more for a bonus level and leaves the unlocked level alone', () => {
  const before = coins();
  const paid = useProgressStore.getState().completeLevel(-1, 3);
  expect(paid).toBe(coinReward(3, true, true));
  expect(paid).toBeGreaterThan(coinReward(3, true));
  expect(coins()).toBe(before + paid);
  expect(useProgressStore.getState().unlockedLevel).toBe(1);
});
