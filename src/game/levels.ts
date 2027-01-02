/**
 * Level numbering. Normal levels are 1, 2, 3... A bonus level follows every
 * `BONUS_EVERY` normal levels and has a negative id (-1 after level 7, -2
 * after level 14...), so adding bonus levels never renumbers saved progress.
 */
export const BONUS_EVERY = 7;

export const isBonusLevel = (levelId: number): boolean => levelId < 0;

/** 1 for the first bonus level, 2 for the second... */
export const bonusNumber = (levelId: number): number => -levelId;

/** The normal level a player must finish to open this bonus level. */
export const bonusUnlockedBy = (levelId: number): number =>
  bonusNumber(levelId) * BONUS_EVERY;

/** The bonus level that comes right after this normal level, if there is one. */
export const bonusAfter = (levelId: number): number | null =>
  levelId > 0 && levelId % BONUS_EVERY === 0 ? -(levelId / BONUS_EVERY) : null;

type DoneLevels = Readonly<Record<number, unknown>>;

/** What to play after `levelId`. A bonus level already finished is skipped. */
export const nextLevelId = (levelId: number, done: DoneLevels): number => {
  if (isBonusLevel(levelId)) {
    return bonusUnlockedBy(levelId) + 1;
  }
  const bonus = bonusAfter(levelId);
  return bonus !== null && done[bonus] === undefined ? bonus : levelId + 1;
};

/** Where the Play button goes: the newest level, or the bonus just before it. */
export const levelToPlay = (unlockedLevel: number, done: DoneLevels): number =>
  unlockedLevel > 1 ? nextLevelId(unlockedLevel - 1, done) : unlockedLevel;

/** Normal levels left, counting this one, before the next bonus level. */
export const levelsToBonus = (levelId: number): number =>
  BONUS_EVERY - ((levelId - 1) % BONUS_EVERY);
