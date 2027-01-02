/**
 * Core game types. The engine has no React or React Native imports, so it
 * can be unit tested on its own and reused by the solver and the UI.
 */

/** Index into `liquidColors` in the theme. */
export type ColorId = number;

/** One tube, listed from bottom to top. */
export type Tube = readonly ColorId[];

export type Board = {
  readonly tubes: readonly Tube[];
  /** How many segments one tube holds (classic game: 4). */
  readonly capacity: number;
};

export type Move = {
  readonly from: number;
  readonly to: number;
  /** Segments that moved. Undo needs this to put them back. */
  readonly amount: number;
  readonly color: ColorId;
};

export type PourBlockReason =
  | 'same-tube'
  | 'invalid-index'
  | 'source-empty'
  | 'target-full'
  | 'color-mismatch'
  | 'source-complete';

export type PourCheck =
  | { readonly ok: true; readonly amount: number; readonly color: ColorId }
  | { readonly ok: false; readonly reason: PourBlockReason };

export type LevelConfig = {
  readonly colors: number;
  readonly emptyTubes: number;
  readonly capacity: number;
  readonly seed: number;
  /** Colours stay hidden until they are on top (bonus levels). */
  readonly mystery?: boolean;
};

export type Level = {
  readonly id: number;
  readonly config: LevelConfig;
  readonly board: Board;
  /** Moves the solver needed; used later for star rating. */
  readonly parMoves: number;
};
