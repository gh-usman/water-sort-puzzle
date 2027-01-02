/**
 * Pure geometry for the board: where each tube sits, and where the source
 * tube goes when it pours. No React here, so it is easy to test.
 */

import { BOTTLE_RATIO, FULL_LINE_RATIO } from '../../../util/bottle';

export type Point = { x: number; y: number };

export type TubeFrame = {
  /** Top-left corner inside the board. */
  x: number;
  y: number;
};

export type BoardLayout = {
  tubeWidth: number;
  tubeHeight: number;
  frames: TubeFrame[];
  width: number;
  height: number;
};

const MAX_TUBE_WIDTH = 62;
const MIN_GAP = 7;
const ROW_GAP_RATIO = 0.22; // of tube height
const MAX_ROWS = 3;
/** Room above the top row for a tilted tube during a pour. */
export const TOP_ROOM_RATIO = 0.55;

/** Tubes in each row, as even as possible, with the longer rows on top. */
export const rowSizes = (count: number, rows: number): number[] =>
  Array.from(
    { length: rows },
    (_, row) => Math.floor(count / rows) + (row < count % rows ? 1 : 0),
  );

/** Widest tube that still fits when the board has this many rows. */
const fittingWidth = (
  count: number,
  rows: number,
  availableWidth: number,
  availableHeight: number,
): number => {
  const cols = Math.ceil(count / rows);
  const byWidth = (availableWidth - MIN_GAP * (cols + 1)) / cols;
  const heightFactor = TOP_ROOM_RATIO + rows + (rows - 1) * ROW_GAP_RATIO;
  const byHeight = availableHeight / (heightFactor * BOTTLE_RATIO);
  return Math.max(16, Math.min(MAX_TUBE_WIDTH, byWidth, byHeight));
};

/** Places the tubes in the number of rows that makes them biggest. */
export const computeBoardLayout = (
  count: number,
  availableWidth: number,
  availableHeight = Number.POSITIVE_INFINITY,
): BoardLayout => {
  let rows = 1;
  let tubeWidth = 0;
  for (let option = 1; option <= Math.min(MAX_ROWS, count); option++) {
    const fitting = fittingWidth(
      count,
      option,
      availableWidth,
      availableHeight,
    );
    if (fitting > tubeWidth) {
      rows = option;
      tubeWidth = fitting;
    }
  }
  const tubeHeight = tubeWidth * BOTTLE_RATIO;
  const rowGap = tubeHeight * ROW_GAP_RATIO;
  const topRoom = tubeHeight * TOP_ROOM_RATIO;

  const frames = rowSizes(count, rows).flatMap((inRow, row) => {
    const gap = (availableWidth - inRow * tubeWidth) / (inRow + 1);
    return Array.from({ length: inRow }, (_, col) => ({
      x: gap + col * (tubeWidth + gap),
      y: topRoom + row * (tubeHeight + rowGap),
    }));
  });

  return {
    tubeWidth,
    tubeHeight,
    frames,
    width: availableWidth,
    height: topRoom + rows * tubeHeight + (rows - 1) * rowGap,
  };
};

export const POUR_ANGLE_DEG = 72;
/** Mouth height above the target opening, as a share of tube height. */
const MOUTH_GAP_RATIO = 0.14;

export type PourPose = {
  /** Translate for the source tube, from its resting place. */
  dx: number;
  dy: number;
  /** Rotation in degrees; positive is clockwise. */
  angle: number;
  /** Where the liquid leaves the source tube. */
  mouth: Point;
};

/**
 * Puts the source tube beside the target with its mouth just above the
 * target's opening, tilted toward it. It comes from the side it is on,
 * unless that side has no room (target near the screen edge).
 */
export const computePourPose = (
  source: TubeFrame,
  target: TubeFrame,
  tubeWidth: number,
  tubeHeight: number,
  boardWidth = Number.POSITIVE_INFINITY,
): PourPose => {
  const targetCenter = target.x + tubeWidth / 2;
  const reach =
    tubeHeight * Math.sin((POUR_ANGLE_DEG * Math.PI) / 180) + tubeWidth / 2;
  const roomLeft = targetCenter >= reach;
  const roomRight = boardWidth - targetCenter >= reach;
  let fromLeft = source.x <= target.x;
  if (fromLeft && !roomLeft && roomRight) {
    fromLeft = false;
  } else if (!fromLeft && !roomRight && roomLeft) {
    fromLeft = true;
  }
  const angle = fromLeft ? POUR_ANGLE_DEG : -POUR_ANGLE_DEG;
  const rad = (angle * Math.PI) / 180;
  const half = tubeHeight / 2;

  const mouth = {
    x: target.x + tubeWidth / 2,
    y: target.y - tubeHeight * MOUTH_GAP_RATIO,
  };
  // Offset of the tube's top-centre from its centre after rotation.
  const offset = { x: half * Math.sin(rad), y: -half * Math.cos(rad) };
  const center = { x: mouth.x - offset.x, y: mouth.y - offset.y };
  const restCenter = { x: source.x + tubeWidth / 2, y: source.y + half };

  return {
    dx: center.x - restCenter.x,
    dy: center.y - restCenter.y,
    angle,
    mouth,
  };
};

/** Vertical geometry of liquid inside a tube, shared by drawing and the pour stream. */
export const liquidMetrics = (tubeHeight: number, capacity: number) => {
  const topSpace = tubeHeight * FULL_LINE_RATIO;
  const bottomInset = 3;
  const segmentHeight = (tubeHeight - topSpace - bottomInset) / capacity;
  return { topSpace, bottomInset, segmentHeight };
};
