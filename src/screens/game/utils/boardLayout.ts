/**
 * Pure geometry for the board: where each tube sits, and where the source
 * tube goes when it pours. No React here, so it is easy to test.
 */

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

const TUBE_RATIO = 190 / 54; // height / width
const MAX_TUBE_WIDTH = 54;
const MIN_GAP = 10;
const ROW_GAP_RATIO = 0.35; // of tube height
/** Room above the top row for a tilted tube during a pour. */
export const TOP_ROOM_RATIO = 0.55;

/** Tubes per row: one row up to 6 tubes, two rows after that. */
export const tubesPerRow = (count: number): number =>
  count <= 6 ? count : Math.ceil(count / 2);

export const computeBoardLayout = (
  count: number,
  availableWidth: number,
  availableHeight?: number,
): BoardLayout => {
  const cols = Math.max(tubesPerRow(count), 1);
  const rows = Math.ceil(count / cols);
  const maxWidthFromWidth =
    (availableWidth - MIN_GAP * (cols + 1)) / (cols * 1.15);
  const heightFactor = TOP_ROOM_RATIO + rows + (rows - 1) * ROW_GAP_RATIO;
  const maxWidthFromHeight =
    availableHeight && availableHeight > 0
      ? availableHeight / (heightFactor * TUBE_RATIO)
      : Number.POSITIVE_INFINITY;
  const tubeWidth = Math.max(
    16,
    Math.min(MAX_TUBE_WIDTH, maxWidthFromWidth, maxWidthFromHeight),
  );
  const tubeHeight = tubeWidth * TUBE_RATIO;
  const rowGap = tubeHeight * ROW_GAP_RATIO;
  const topRoom = tubeHeight * TOP_ROOM_RATIO;

  const frames: TubeFrame[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? count - row * cols : cols;
    const col = i - row * cols;
    const gap = (availableWidth - inRow * tubeWidth) / (inRow + 1);
    frames.push({
      x: gap + col * (tubeWidth + gap),
      y: topRoom + row * (tubeHeight + rowGap),
    });
  }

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
  const topSpace = tubeHeight * 0.1;
  const bottomInset = 3;
  const segmentHeight = (tubeHeight - topSpace - bottomInset) / capacity;
  return { topSpace, bottomInset, segmentHeight };
};
