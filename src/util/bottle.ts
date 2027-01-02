/**
 * Bottle outlines as SVG paths, shared by the game board and the small
 * decorative bottles in menus. Every shape has the same mouth, liquid line and
 * overall box, so layout and pouring do not care which one is used.
 */

import { BONUS_EVERY, isBonusLevel } from '../game/levels';

export type BottleShape = 'classic' | 'curvy' | 'potion';

/** A new shape every seven levels; bonus levels have their own. */
export const bottleForLevel = (levelId: number): BottleShape => {
  if (isBonusLevel(levelId)) {
    return 'potion';
  }
  const block = Math.floor((levelId - 1) / BONUS_EVERY);
  return block % 2 === 0 ? 'classic' : 'curvy';
};

/** Height / width of every bottle. */
export const BOTTLE_RATIO = 3.2;
/** Liquid of a full bottle stops here, as a share of the height from the top. */
export const FULL_LINE_RATIO = 0.22;
/** Height of the lip at the mouth. */
export const LIP_RATIO = 0.055;
/** Width of the lip, as a share of the bottle's width. */
export const LIP_WIDTH_RATIO = 0.6;

type Outline = {
  /** Half of the neck's width. */
  neck: number;
  /** Where the neck ends and the shoulder starts. */
  neckEnd: number;
  /** Where the body reaches its full width. */
  bodyStart: number;
  /** How far the sides come in at the bottom. */
  taper: number;
  /** Corner radius at the bottom, as a share of the width. */
  bottomRadius: number;
};

const outlines: Record<BottleShape, Outline> = {
  classic: {
    neck: 0.22,
    neckEnd: 0.1,
    bodyStart: 0.25,
    taper: 0,
    bottomRadius: 0.34,
  },
  curvy: {
    neck: 0.2,
    neckEnd: 0.13,
    bodyStart: 0.36,
    taper: 0.11,
    bottomRadius: 0.22,
  },
  potion: {
    neck: 0.2,
    neckEnd: 0.12,
    bodyStart: 0.66,
    taper: 0,
    bottomRadius: 0.5,
  },
};

/** The glass from the lip down, closed at the top. `inset` shrinks it. */
export const bottlePath = (
  shape: BottleShape,
  width: number,
  height: number,
  inset = 0,
): string => {
  const o = outlines[shape];
  const mid = width / 2;
  const neckL = mid - width * o.neck + inset;
  const neckR = width - neckL;
  const left = inset;
  const right = width - inset;
  const top = height * LIP_RATIO;
  const neckEnd = height * o.neckEnd;
  const body = height * o.bodyStart;
  const bend = (body - neckEnd) * 0.55;
  const bottom = height - inset;
  const r = Math.max(width * o.bottomRadius - inset, 1);
  const taper = width * o.taper;
  const side = bottom - r;
  const k = (side - body) * 0.5;
  return [
    `M${neckL} ${top}`,
    `V${neckEnd}`,
    `C${neckL} ${neckEnd + bend} ${left} ${body - bend} ${left} ${body}`,
    `C${left} ${body + k} ${left + taper} ${side - k} ${left + taper} ${side}`,
    `Q${left + taper} ${bottom} ${left + taper + r} ${bottom}`,
    `H${right - taper - r}`,
    `Q${right - taper} ${bottom} ${right - taper} ${side}`,
    `C${right - taper} ${side - k} ${right} ${body + k} ${right} ${body}`,
    `C${right} ${body - bend} ${neckR} ${neckEnd + bend} ${neckR} ${neckEnd}`,
    `V${top}`,
    'Z',
  ].join(' ');
};

/** Cork that closes a finished bottle; sticks out above the lip. */
export const corkPath = (width: number, height: number): string => {
  const mid = width / 2;
  const top = width * 0.23;
  const low = width * 0.17;
  const y0 = -height * 0.055;
  const y1 = height * LIP_RATIO * 1.5;
  return `M${mid - top} ${y0} H${mid + top} L${mid + low} ${y1} H${
    mid - low
  } Z`;
};

/** A ribbon of light that winds around a bottle from bottom to top. */
export const swirlPath = (width: number, height: number): string => {
  const turns = 2.5;
  const steps = 60;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const x = width / 2 + Math.cos(angle) * width * 0.72;
    const y = height * (0.95 - t * 0.8) + Math.sin(angle) * width * 0.16;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join(' L')}`;
};
